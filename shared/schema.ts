import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean, jsonb, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("recruiter"), // recruiter, viewer
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobDescriptions = pgTable("job_descriptions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  filename: text("filename").notNull(),
  content: text("content").notNull(),
  parsedData: jsonb("parsed_data"), // structured JD data
  requiredSkills: text("required_skills").array(),
  niceToHaveSkills: text("nice_to_have_skills").array(),
  minExperience: integer("min_experience"),
  location: text("location"),
  seniority: text("seniority"),
  embeddings: real("embeddings").array(), // for semantic search
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  purgeAt: timestamp("purge_at").notNull(),
});

export const candidates = pgTable("candidates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  filename: text("filename").notNull(),
  content: text("content").notNull(),
  parsedData: jsonb("parsed_data"), // structured CV data
  skills: text("skills").array(),
  experience: jsonb("experience"), // array of experience objects
  education: jsonb("education"), // array of education objects
  certifications: text("certifications").array(),
  languages: text("languages").array(),
  embeddings: real("embeddings").array(), // for semantic search
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  purgeAt: timestamp("purge_at").notNull(),
});

export const analyses = pgTable("analyses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  jdId: uuid("jd_id").references(() => jobDescriptions.id),
  candidateIds: uuid("candidate_ids").array(),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  results: jsonb("results"), // ranked candidate results with scores
  config: jsonb("config"), // analysis configuration (weights, filters, options)
  executedBy: varchar("executed_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const candidateScores = pgTable("candidate_scores", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  analysisId: uuid("analysis_id").references(() => analyses.id),
  candidateId: uuid("candidate_id").references(() => candidates.id),
  jdId: uuid("jd_id").references(() => jobDescriptions.id),
  overallScore: real("overall_score").notNull(),
  skillsScore: real("skills_score").notNull(),
  experienceScore: real("experience_score").notNull(),
  semanticScore: real("semantic_score").notNull(),
  leadershipScore: real("leadership_score"),
  bonusScore: real("bonus_score"),
  evidence: jsonb("evidence"), // matched skills, experience chunks, etc.
  explanation: text("explanation"),
  rank: integer("rank"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const jobDescriptionsRelations = relations(jobDescriptions, ({ one, many }) => ({
  uploadedBy: one(users, {
    fields: [jobDescriptions.uploadedBy],
    references: [users.id],
  }),
  analyses: many(analyses),
  candidateScores: many(candidateScores),
}));

export const candidatesRelations = relations(candidates, ({ one, many }) => ({
  uploadedBy: one(users, {
    fields: [candidates.uploadedBy],
    references: [users.id],
  }),
  candidateScores: many(candidateScores),
}));

export const analysesRelations = relations(analyses, ({ one, many }) => ({
  jobDescription: one(jobDescriptions, {
    fields: [analyses.jdId],
    references: [jobDescriptions.id],
  }),
  executedBy: one(users, {
    fields: [analyses.executedBy],
    references: [users.id],
  }),
  candidateScores: many(candidateScores),
}));

export const candidateScoresRelations = relations(candidateScores, ({ one }) => ({
  analysis: one(analyses, {
    fields: [candidateScores.analysisId],
    references: [analyses.id],
  }),
  candidate: one(candidates, {
    fields: [candidateScores.candidateId],
    references: [candidates.id],
  }),
  jobDescription: one(jobDescriptions, {
    fields: [candidateScores.jdId],
    references: [jobDescriptions.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
});

export const insertJobDescriptionSchema = createInsertSchema(jobDescriptions).omit({
  id: true,
  createdAt: true,
  purgeAt: true,
});

export const insertCandidateSchema = createInsertSchema(candidates).omit({
  id: true,
  createdAt: true,
  purgeAt: true,
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertCandidateScoreSchema = createInsertSchema(candidateScores).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertJobDescription = z.infer<typeof insertJobDescriptionSchema>;
export type JobDescription = typeof jobDescriptions.$inferSelect;

export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Candidate = typeof candidates.$inferSelect;

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analyses.$inferSelect;

export type InsertCandidateScore = z.infer<typeof insertCandidateScoreSchema>;
export type CandidateScore = typeof candidateScores.$inferSelect;

// Additional schemas for API
export const analysisConfigSchema = z.object({
  weights: z.object({
    skills: z.number().min(0).max(1).default(0.35),
    experience: z.number().min(0).max(1).default(0.25),
    semantic: z.number().min(0).max(1).default(0.30),
    leadership: z.number().min(0).max(1).default(0.10),
  }),
  filters: z.object({
    minExperience: z.number().optional(),
    location: z.string().optional(),
    mustHaveSkills: z.array(z.string()).optional(),
  }),
  options: z.object({
    includeLLMSignals: z.boolean().default(true),
    generateExplanations: z.boolean().default(true),
    heuristicOnly: z.boolean().default(false),
  }),
});

export type AnalysisConfig = z.infer<typeof analysisConfigSchema>;

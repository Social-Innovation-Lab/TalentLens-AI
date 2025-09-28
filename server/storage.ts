import { 
  users, 
  jobDescriptions, 
  candidates, 
  analyses, 
  candidateScores,
  type User, 
  type InsertUser,
  type JobDescription,
  type InsertJobDescription,
  type Candidate,
  type InsertCandidate,
  type Analysis,
  type InsertAnalysis,
  type CandidateScore,
  type InsertCandidateScore
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, sql, lt, inArray, or } from "drizzle-orm";
import session from "express-session";
import createMemoryStore from "memorystore";

export interface IStorage {
  // Authentication integration - blueprint:javascript_auth_all_persistance
  sessionStore: any;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Job Description operations
  createJobDescription(jd: InsertJobDescription): Promise<JobDescription>;
  getJobDescription(id: string): Promise<JobDescription | undefined>;
  getJobDescriptions(userId: string): Promise<JobDescription[]>;
  deleteJobDescription(id: string): Promise<void>;

  // Candidate operations
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  getCandidate(id: string): Promise<Candidate | undefined>;
  getCandidates(userId: string): Promise<Candidate[]>;
  getCandidatesByIds(ids: string[]): Promise<Candidate[]>;
  deleteCandidate(id: string): Promise<void>;

  // Analysis operations
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysis(id: string): Promise<Analysis | undefined>;
  getAnalyses(userId: string): Promise<Analysis[]>;
  updateAnalysisStatus(id: string, status: string, results?: any): Promise<void>;
  completeAnalysis(id: string, results: any): Promise<void>;

  // Score operations
  createCandidateScore(score: InsertCandidateScore): Promise<CandidateScore>;
  getCandidateScores(analysisId: string): Promise<CandidateScore[]>;
  getCandidateScoresByJD(jdId: string): Promise<CandidateScore[]>;

  // Purge operations (GDPR compliance)
  purgeExpiredData(): Promise<{ purgedCandidates: number; purgedJDs: number }>;
  getExpiringData(): Promise<{ candidates: Candidate[]; jobDescriptions: JobDescription[] }>;
}

// Authentication integration - blueprint:javascript_auth_all_persistance
const MemoryStore = createMemoryStore(session);

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
  }
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createJobDescription(jd: InsertJobDescription): Promise<JobDescription> {
    const purgeAt = new Date();
    purgeAt.setDate(purgeAt.getDate() + 30); // 30 days retention

    const [jobDescription] = await db
      .insert(jobDescriptions)
      .values({ ...jd, purgeAt })
      .returning();
    return jobDescription;
  }

  async getJobDescription(id: string): Promise<JobDescription | undefined> {
    const [jd] = await db.select().from(jobDescriptions).where(eq(jobDescriptions.id, id));
    return jd || undefined;
  }

  async getJobDescriptions(userId: string): Promise<JobDescription[]> {
    return await db
      .select()
      .from(jobDescriptions)
      .where(eq(jobDescriptions.uploadedBy, userId))
      .orderBy(desc(jobDescriptions.createdAt));
  }

  async deleteJobDescription(id: string): Promise<void> {
    await db.delete(jobDescriptions).where(eq(jobDescriptions.id, id));
  }

  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const purgeAt = new Date();
    purgeAt.setDate(purgeAt.getDate() + 30); // 30 days retention

    const [newCandidate] = await db
      .insert(candidates)
      .values({ ...candidate, purgeAt })
      .returning();
    return newCandidate;
  }

  async getCandidate(id: string): Promise<Candidate | undefined> {
    const [candidate] = await db.select().from(candidates).where(eq(candidates.id, id));
    return candidate || undefined;
  }

  async getCandidates(userId: string): Promise<Candidate[]> {
    return await db
      .select()
      .from(candidates)
      .where(eq(candidates.uploadedBy, userId))
      .orderBy(desc(candidates.createdAt));
  }

  async getCandidatesByIds(ids: string[]): Promise<Candidate[]> {
    if (ids.length === 0) return [];
    
    // Use OR conditions for each ID since array handling is problematic
    const conditions = ids.map(id => eq(candidates.id, id));
    return await db
      .select()
      .from(candidates)
      .where(or(...conditions));
  }

  async deleteCandidate(id: string): Promise<void> {
    await db.delete(candidates).where(eq(candidates.id, id));
  }

  async createAnalysis(analysis: InsertAnalysis): Promise<Analysis> {
    const [newAnalysis] = await db
      .insert(analyses)
      .values(analysis)
      .returning();
    return newAnalysis;
  }

  async getAnalysis(id: string): Promise<Analysis | undefined> {
    const [analysis] = await db.select().from(analyses).where(eq(analyses.id, id));
    return analysis || undefined;
  }

  async getAnalyses(userId: string): Promise<Analysis[]> {
    return await db
      .select()
      .from(analyses)
      .where(eq(analyses.executedBy, userId))
      .orderBy(desc(analyses.createdAt));
  }

  async updateAnalysisStatus(id: string, status: string, results?: any): Promise<void> {
    const updateData: any = { status };
    if (results) updateData.results = results;
    if (status === 'completed') updateData.completedAt = new Date();

    await db
      .update(analyses)
      .set(updateData)
      .where(eq(analyses.id, id));
  }

  async completeAnalysis(id: string, results: any): Promise<void> {
    await db
      .update(analyses)
      .set({ 
        status: 'completed', 
        results, 
        completedAt: new Date() 
      })
      .where(eq(analyses.id, id));
  }

  async createCandidateScore(score: InsertCandidateScore): Promise<CandidateScore> {
    const [newScore] = await db
      .insert(candidateScores)
      .values(score)
      .returning();
    return newScore;
  }

  async getCandidateScores(analysisId: string): Promise<CandidateScore[]> {
    return await db
      .select()
      .from(candidateScores)
      .where(eq(candidateScores.analysisId, analysisId))
      .orderBy(asc(candidateScores.rank));
  }

  async getCandidateScoresByJD(jdId: string): Promise<CandidateScore[]> {
    return await db
      .select()
      .from(candidateScores)
      .where(eq(candidateScores.jdId, jdId))
      .orderBy(desc(candidateScores.overallScore));
  }

  async purgeExpiredData(): Promise<{ purgedCandidates: number; purgedJDs: number }> {
    const now = new Date();
    
    // Purge expired candidates
    const expiredCandidates = await db
      .delete(candidates)
      .where(lt(candidates.purgeAt, now))
      .returning({ id: candidates.id });

    // Purge expired job descriptions
    const expiredJDs = await db
      .delete(jobDescriptions)
      .where(lt(jobDescriptions.purgeAt, now))
      .returning({ id: jobDescriptions.id });

    return {
      purgedCandidates: expiredCandidates.length,
      purgedJDs: expiredJDs.length
    };
  }

  async getExpiringData(): Promise<{ candidates: Candidate[]; jobDescriptions: JobDescription[] }> {
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const expiringCandidates = await db
      .select()
      .from(candidates)
      .where(lt(candidates.purgeAt, threeDaysFromNow));

    const expiringJDs = await db
      .select()
      .from(jobDescriptions)
      .where(lt(jobDescriptions.purgeAt, threeDaysFromNow));

    return {
      candidates: expiringCandidates,
      jobDescriptions: expiringJDs
    };
  }
}

export const storage = new DatabaseStorage();

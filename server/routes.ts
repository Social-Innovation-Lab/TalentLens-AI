import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
// Authentication integration - blueprint:javascript_auth_all_persistance
import { setupAuth } from "./auth";
import { z } from "zod";
import { 
  insertJobDescriptionSchema, 
  insertCandidateSchema, 
  insertAnalysisSchema,
  analysisConfigSchema,
  type AnalysisConfig
} from "@shared/schema";
import { parseCV } from "./services/cv_parser";
import { parseJD } from "./services/jd_parser";
import { generateEmbeddings } from "./services/embeddings";
import { calculateScores } from "./services/scoring";
import { generateLLMSignals } from "./services/llm_signals";
import { extractTextWithOCR } from "./services/ocr";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

// File upload schema
const fileUploadSchema = z.object({
  files: z.array(z.object({
    originalname: z.string(),
    mimetype: z.string(),
    size: z.number(),
    path: z.string(),
  })).min(1)
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication integration - blueprint:javascript_auth_all_persistance
  setupAuth(app);
  
  // Health check
  app.get("/api/health", async (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Upload CVs
  app.post("/api/upload/cvs", upload.array('files'), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const userId = req.user?.id || 'anonymous'; // Authentication integration
      const uploadedCandidates = [];

      for (const file of req.files) {
        try {
          // Read file content
          let content = '';
          const ext = path.extname(file.originalname).toLowerCase();
          
          if (ext === '.txt') {
            content = fs.readFileSync(file.path, 'utf-8');
          } else {
            // Try regular parsing first, fallback to OCR
            try {
              content = await parseCV(file.path, ext);
            } catch (error) {
              console.log(`Regular parsing failed for ${file.originalname}, trying OCR...`);
              content = await extractTextWithOCR(file.path);
            }
          }

          if (!content.trim()) {
            throw new Error('No text content extracted from file');
          }

          // Parse CV content
          const parsedData = await parseCV(content);
          
          // Generate embeddings
          const embeddings = await generateEmbeddings(content);

          // Create candidate record
          const candidate = await storage.createCandidate({
            name: parsedData.name || 'Unknown',
            email: parsedData.email,
            phone: parsedData.phone,
            filename: file.originalname,
            content,
            parsedData: parsedData as any,
            skills: parsedData.skills || [],
            experience: parsedData.experience as any,
            education: parsedData.education as any,
            certifications: parsedData.certifications || [],
            languages: parsedData.languages || [],
            embeddings,
            uploadedBy: userId,
          });

          uploadedCandidates.push({
            id: candidate.id,
            name: candidate.name,
            filename: candidate.filename,
            status: 'processed'
          });

        } catch (error) {
          console.error(`Error processing file ${file.originalname}:`, error);
          uploadedCandidates.push({
            filename: file.originalname,
            status: 'failed',
            error: error instanceof Error ? error.message : 'Processing failed'
          });
        } finally {
          // Clean up temp file
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }
      }

      res.json({ 
        message: 'CVs processed', 
        candidates: uploadedCandidates,
        totalUploaded: uploadedCandidates.length,
        successful: uploadedCandidates.filter(c => c.status === 'processed').length
      });

    } catch (error) {
      console.error('Error uploading CVs:', error);
      res.status(500).json({ 
        error: 'Failed to process CVs',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Upload Job Description
  app.post("/api/upload/jd", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const userId = req.user?.id || 'anonymous'; // Authentication integration
      const file = req.file;

      try {
        // Read file content
        let content = '';
        const ext = path.extname(file.originalname).toLowerCase();
        
        if (ext === '.txt') {
          content = fs.readFileSync(file.path, 'utf-8');
        } else {
          // Try regular parsing first, fallback to OCR
          try {
            content = await parseJD(file.path, ext);
          } catch (error) {
            console.log(`Regular parsing failed for ${file.originalname}, trying OCR...`);
            content = await extractTextWithOCR(file.path);
          }
        }

        if (!content.trim()) {
          throw new Error('No text content extracted from file');
        }

        // Parse JD content
        const parsedData = await parseJD(content);
        
        // Generate embeddings
        const embeddings = await generateEmbeddings(content);

        // Create job description record
        const jobDescription = await storage.createJobDescription({
          title: parsedData.title || 'Untitled Position',
          filename: file.originalname,
          content,
          parsedData: parsedData as any,
          requiredSkills: parsedData.requiredSkills || [],
          niceToHaveSkills: parsedData.niceToHaveSkills || [],
          minExperience: parsedData.minExperience,
          location: parsedData.location,
          seniority: parsedData.seniority,
          embeddings,
          uploadedBy: userId,
        });

        res.json({ 
          message: 'Job description processed successfully',
          jd: {
            id: jobDescription.id,
            title: jobDescription.title,
            filename: jobDescription.filename,
            status: 'processed'
          }
        });

      } catch (error) {
        console.error(`Error processing JD ${file.originalname}:`, error);
        res.status(500).json({
          error: 'Failed to process job description',
          details: error instanceof Error ? error.message : 'Processing failed'
        });
      } finally {
        // Clean up temp file
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }

    } catch (error) {
      console.error('Error uploading JD:', error);
      res.status(500).json({ 
        error: 'Failed to process job description',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Run Analysis
  app.post("/api/analyse/run", async (req, res) => {
    try {
      const { jdId, candidateIds, config } = req.body;
      
      if (!jdId || !candidateIds || !Array.isArray(candidateIds)) {
        return res.status(400).json({ error: "jdId and candidateIds array are required" });
      }

      const userId = req.headers['user-id'] as string || 'anonymous';
      
      // Validate config
      const analysisConfig: AnalysisConfig = analysisConfigSchema.parse(config || {});

      // Create analysis record
      const analysis = await storage.createAnalysis({
        jdId,
        candidateIds,
        status: 'processing',
        config: analysisConfig as any,
        executedBy: userId,
      });

      // Start async processing
      processAnalysis(analysis.id, jdId, candidateIds, analysisConfig).catch(error => {
        console.error('Analysis processing failed:', error);
        storage.updateAnalysisStatus(analysis.id, 'failed');
      });

      res.json({ 
        message: 'Analysis started',
        analysisId: analysis.id,
        status: 'processing'
      });

    } catch (error) {
      console.error('Error starting analysis:', error);
      res.status(500).json({ 
        error: 'Failed to start analysis',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get Analysis Results
  // Route for getting list of analyses (backup for /api/analyses)
  app.get("/api/analyse", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string || 'anonymous';
      const analyses = await storage.getAnalyses(userId);
      res.json(analyses);
    } catch (error) {
      console.error('Error fetching analyses:', error);
      res.status(500).json({ error: 'Failed to fetch analyses' });
    }
  });

  app.get("/api/analyse/:analysisId", async (req, res) => {
    try {
      const { analysisId } = req.params;
      
      const analysis = await storage.getAnalysis(analysisId);
      console.log(`[API] GET /api/analyse/${analysisId} - Analysis status: ${analysis?.status}, ID: ${analysis?.id}`);
      
      if (!analysis) {
        console.log(`[API] Analysis ${analysisId} not found`);
        return res.status(404).json({ error: "Analysis not found" });
      }

      if (analysis.status === 'completed') {
        console.log(`[API] Analysis ${analysisId} is completed, fetching scores and candidates`);
        const scores = await storage.getCandidateScores(analysisId);
        console.log(`[API] Found ${scores.length} candidate scores for analysis ${analysisId}`);
        
        const candidates = await storage.getCandidatesByIds(
          scores.map(s => s.candidateId!)
        );
        console.log(`[API] Found ${candidates.length} candidates for analysis ${analysisId}`);
        
        const jd = await storage.getJobDescription(analysis.jdId!);

        // Merge candidate data with scores
        const results = scores.map(score => {
          const candidate = candidates.find(c => c.id === score.candidateId);
          return {
            candidate: candidate ? {
              id: candidate.id,
              name: candidate.name,
              email: candidate.email,
              phone: candidate.phone,
              filename: candidate.filename,
              skills: candidate.skills,
              experience: candidate.experience,
            } : null,
            score: {
              overall: score.overallScore,
              skills: score.skillsScore,
              experience: score.experienceScore,
              semantic: score.semanticScore,
              leadership: score.leadershipScore,
              bonus: score.bonusScore,
              rank: score.rank,
              evidence: score.evidence,
              explanation: score.explanation,
            }
          };
        }).filter(r => r.candidate !== null);

        res.json({
          analysis,
          jobDescription: jd,
          results,
          summary: {
            totalCandidates: results.length,
            qualifiedMatches: results.filter(r => r.score.overall >= 70).length,
            avgScore: results.reduce((sum, r) => sum + r.score.overall, 0) / results.length,
          }
        });
      } else {
        res.json({ 
          analysis,
          status: analysis.status,
          message: analysis.status === 'processing' ? 'Analysis in progress...' : 'Analysis pending'
        });
      }

    } catch (error) {
      console.error('Error fetching analysis:', error);
      res.status(500).json({ 
        error: 'Failed to fetch analysis',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Export Results
  app.get("/api/export/csv", async (req, res) => {
    try {
      const { analysisId } = req.query;
      
      if (!analysisId) {
        return res.status(400).json({ error: "analysisId is required" });
      }

      const scores = await storage.getCandidateScores(analysisId as string);
      const candidates = await storage.getCandidatesByIds(
        scores.map(s => s.candidateId!)
      );

      // Generate CSV content
      const csvHeader = 'Rank,Name,Email,Phone,Overall Score,Skills Score,Experience Score,Semantic Score,Leadership Score,Filename\n';
      const csvRows = scores.map(score => {
        const candidate = candidates.find(c => c.id === score.candidateId);
        if (!candidate) return '';
        
        return [
          score.rank,
          `"${candidate.name}"`,
          `"${candidate.email || ''}"`,
          `"${candidate.phone || ''}"`,
          score.overallScore.toFixed(2),
          score.skillsScore.toFixed(2),
          score.experienceScore.toFixed(2),
          score.semanticScore.toFixed(2),
          (score.leadershipScore || 0).toFixed(2),
          `"${candidate.filename}"`
        ].join(',');
      }).filter(row => row).join('\n');

      const csvContent = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="analysis_${analysisId}_results.csv"`);
      res.send(csvContent);

    } catch (error) {
      console.error('Error exporting CSV:', error);
      res.status(500).json({ 
        error: 'Failed to export CSV',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get user's job descriptions
  app.get("/api/job-descriptions", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string || 'anonymous';
      const jobDescriptions = await storage.getJobDescriptions(userId);
      res.json(jobDescriptions);
    } catch (error) {
      console.error('Error fetching job descriptions:', error);
      res.status(500).json({ error: 'Failed to fetch job descriptions' });
    }
  });

  // Get user's candidates
  app.get("/api/candidates", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string || 'anonymous';
      const candidates = await storage.getCandidates(userId);
      res.json(candidates);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      res.status(500).json({ error: 'Failed to fetch candidates' });
    }
  });

  // Get user's analyses
  app.get("/api/analyses", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string || 'anonymous';
      const analyses = await storage.getAnalyses(userId);
      res.json(analyses);
    } catch (error) {
      console.error('Error fetching analyses:', error);
      res.status(500).json({ error: 'Failed to fetch analyses' });
    }
  });

  // Manual purge trigger (admin only)
  app.post("/api/admin/purge", async (req, res) => {
    try {
      const result = await storage.purgeExpiredData();
      res.json({
        message: 'Purge completed',
        ...result
      });
    } catch (error) {
      console.error('Error during manual purge:', error);
      res.status(500).json({ error: 'Failed to execute purge' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Async function to process analysis
async function processAnalysis(
  analysisId: string, 
  jdId: string, 
  candidateIds: string[], 
  config: AnalysisConfig
) {
  try {
    // Get job description and candidates
    const jd = await storage.getJobDescription(jdId);
    const candidates = await storage.getCandidatesByIds(candidateIds);

    if (!jd) {
      throw new Error('Job description not found');
    }

    const results = [];

    for (const candidate of candidates) {
      try {
        // Calculate scores
        const scores = await calculateScores(candidate, jd, config);
        
        // Generate LLM signals if enabled
        let leadershipScore = 0;
        let explanation = '';
        
        if (config.options.includeLLMSignals && !config.options.heuristicOnly) {
          const llmSignals = await generateLLMSignals(candidate.content || '');
          leadershipScore = llmSignals.leadershipScore * 100;
        }

        if (config.options.generateExplanations && !config.options.heuristicOnly) {
          explanation = await generateLLMSignals(candidate.content || '', scores).then(s => s.explanation);
        }

        // Calculate final composite score
        const compositeScore = (
          scores.skillsScore * config.weights.skills +
          scores.experienceScore * config.weights.experience +
          scores.semanticScore * config.weights.semantic +
          leadershipScore * config.weights.leadership +
          (scores.bonusScore || 0)
        );

        results.push({
          candidateId: candidate.id,
          scores: {
            overall: Math.round(compositeScore * 100) / 100,
            skills: Math.round(scores.skillsScore * 100) / 100,
            experience: Math.round(scores.experienceScore * 100) / 100,
            semantic: Math.round(scores.semanticScore * 100) / 100,
            leadership: Math.round(leadershipScore * 100) / 100,
            bonus: Math.round((scores.bonusScore || 0) * 100) / 100,
            evidence: scores.evidence,
            explanation
          }
        });

      } catch (error) {
        console.error(`Error processing candidate ${candidate.id}:`, error);
        // Continue with other candidates
      }
    }

    // Sort by overall score and assign ranks
    results.sort((a, b) => b.scores.overall - a.scores.overall);
    
    // Save scores to database
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      await storage.createCandidateScore({
        analysisId,
        candidateId: result.candidateId,
        jdId,
        overallScore: result.scores.overall,
        skillsScore: result.scores.skills,
        experienceScore: result.scores.experience,
        semanticScore: result.scores.semantic,
        leadershipScore: result.scores.leadership,
        bonusScore: result.scores.bonus,
        evidence: result.scores.evidence as any,
        explanation: result.scores.explanation,
        rank: i + 1,
      });
    }

    // Update analysis status
    await storage.completeAnalysis(analysisId, { 
      totalProcessed: results.length,
      avgScore: results.reduce((sum, r) => sum + r.scores.overall, 0) / results.length,
      topScore: results[0]?.scores.overall || 0,
      completedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analysis processing failed:', error);
    await storage.updateAnalysisStatus(analysisId, 'failed');
    throw error;
  }
}

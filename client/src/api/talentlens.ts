import { apiRequest } from "@/lib/queryClient";

export interface UploadCVsResponse {
  message: string;
  candidates: Array<{
    id?: string;
    name?: string;
    filename: string;
    status: 'processed' | 'failed';
    error?: string;
  }>;
  totalUploaded: number;
  successful: number;
}

export interface UploadJDResponse {
  message: string;
  jd: {
    id: string;
    title: string;
    filename: string;
    status: 'processed' | 'failed';
  };
}

export interface AnalysisConfig {
  weights: {
    skills: number;
    experience: number;
    semantic: number;
    leadership: number;
  };
  filters: {
    minExperience?: number;
    location?: string;
    mustHaveSkills?: string[];
  };
  options: {
    includeLLMSignals: boolean;
    generateExplanations: boolean;
    heuristicOnly: boolean;
  };
}

export interface RunAnalysisRequest {
  jdId: string;
  candidateIds: string[];
  config?: AnalysisConfig;
}

export interface RunAnalysisResponse {
  message: string;
  analysisId: string;
  status: 'processing';
}

export interface CandidateScore {
  overall: number;
  skills: number;
  experience: number;
  semantic: number;
  leadership?: number;
  bonus?: number;
  rank?: number;
  evidence?: any;
  explanation?: string;
}

export interface AnalysisResult {
  candidate: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    filename: string;
    skills?: string[];
    experience?: any[];
  };
  score: CandidateScore;
}

export interface AnalysisResponse {
  analysis: {
    id: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    createdAt: string;
    completedAt?: string;
  };
  jobDescription?: any;
  results?: AnalysisResult[];
  summary?: {
    totalCandidates: number;
    qualifiedMatches: number;
    avgScore: number;
  };
}

export const talentlensApi = {
  // File uploads
  uploadCVs: async (files: File[]): Promise<UploadCVsResponse> => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    
    const response = await apiRequest('POST', '/api/upload/cvs', formData);
    return response.json();
  },

  uploadJD: async (file: File): Promise<UploadJDResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiRequest('POST', '/api/upload/jd', formData);
    return response.json();
  },

  // Analysis
  runAnalysis: async (request: RunAnalysisRequest): Promise<RunAnalysisResponse> => {
    const response = await apiRequest('POST', '/api/analyse/run', request);
    return response.json();
  },

  getAnalysis: async (analysisId: string): Promise<AnalysisResponse> => {
    const response = await apiRequest('GET', `/api/analyse/${analysisId}`);
    return response.json();
  },

  // Data fetching
  getJobDescriptions: async () => {
    const response = await apiRequest('GET', '/api/job-descriptions');
    return response.json();
  },

  getCandidates: async () => {
    const response = await apiRequest('GET', '/api/candidates');
    return response.json();
  },

  getAnalyses: async () => {
    const response = await apiRequest('GET', '/api/analyses');
    return response.json();
  },

  // Export
  exportCSV: (analysisId: string) => {
    window.open(`/api/export/csv?analysisId=${analysisId}`, '_blank');
  },

  // Admin
  triggerPurge: async () => {
    const response = await apiRequest('POST', '/api/admin/purge');
    return response.json();
  },
};

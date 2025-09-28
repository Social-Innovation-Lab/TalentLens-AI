import type { Candidate, JobDescription, AnalysisConfig } from "@shared/schema";
import { calculateCosineSimilarity } from "./embeddings";

export interface ScoringResult {
  skillsScore: number;
  experienceScore: number;
  semanticScore: number;
  bonusScore?: number;
  evidence: {
    matchedSkills: string[];
    experienceEvidence: string[];
    semanticMatches: string[];
    bonusReasons: string[];
  };
}

export async function calculateScores(
  candidate: Candidate,
  jobDescription: JobDescription,
  config: AnalysisConfig
): Promise<ScoringResult> {
  
  // Calculate skills score
  const skillsResult = calculateSkillsScore(candidate, jobDescription);
  
  // Calculate experience score
  const experienceResult = calculateExperienceScore(candidate, jobDescription);
  
  // Calculate semantic similarity score
  const semanticResult = calculateSemanticScore(candidate, jobDescription);
  
  // Calculate bonus score (location, availability, etc.)
  const bonusResult = calculateBonusScore(candidate, jobDescription);

  return {
    skillsScore: skillsResult.score,
    experienceScore: experienceResult.score,
    semanticScore: semanticResult.score,
    bonusScore: bonusResult.score,
    evidence: {
      matchedSkills: skillsResult.evidence,
      experienceEvidence: experienceResult.evidence,
      semanticMatches: semanticResult.evidence,
      bonusReasons: bonusResult.evidence,
    }
  };
}

function calculateSkillsScore(candidate: Candidate, jobDescription: JobDescription): { score: number; evidence: string[] } {
  const candidateSkills = (candidate.skills || []).map(s => s.toLowerCase());
  const requiredSkills = (jobDescription.requiredSkills || []).map(s => s.toLowerCase());
  const niceToHaveSkills = (jobDescription.niceToHaveSkills || []).map(s => s.toLowerCase());
  
  const matchedRequired: string[] = [];
  const matchedNiceToHave: string[] = [];
  
  // Check required skills (weight 2.0)
  for (const reqSkill of requiredSkills) {
    const match = findSkillMatch(reqSkill, candidateSkills);
    if (match) {
      matchedRequired.push(match);
    }
  }
  
  // Check nice-to-have skills (weight 1.0)
  for (const niceSkill of niceToHaveSkills) {
    const match = findSkillMatch(niceSkill, candidateSkills);
    if (match) {
      matchedNiceToHave.push(match);
    }
  }
  
  // Calculate weighted score
  const totalPossibleScore = (requiredSkills.length * 2) + (niceToHaveSkills.length * 1);
  const actualScore = (matchedRequired.length * 2) + (matchedNiceToHave.length * 1);
  
  const score = totalPossibleScore > 0 ? (actualScore / totalPossibleScore) * 100 : 0;
  
  return {
    score: Math.min(100, score),
    evidence: [...matchedRequired.map(s => `Required: ${s}`), ...matchedNiceToHave.map(s => `Nice-to-have: ${s}`)]
  };
}

function findSkillMatch(targetSkill: string, candidateSkills: string[]): string | null {
  // Exact match
  const exactMatch = candidateSkills.find(skill => skill === targetSkill);
  if (exactMatch) return exactMatch;
  
  // Fuzzy match (>= 0.85 similarity)
  for (const candidateSkill of candidateSkills) {
    const similarity = calculateStringSimilarity(targetSkill, candidateSkill);
    if (similarity >= 0.85) {
      return candidateSkill;
    }
  }
  
  // Partial match (contains or is contained)
  const partialMatch = candidateSkills.find(skill => 
    skill.includes(targetSkill) || targetSkill.includes(skill)
  );
  
  return partialMatch || null;
}

function calculateStringSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

function calculateExperienceScore(candidate: Candidate, jobDescription: JobDescription): { score: number; evidence: string[] } {
  const candidateExp = candidate.experience as any[] || [];
  const minRequired = jobDescription.minExperience || 0;
  
  let totalYears = 0;
  const evidence: string[] = [];
  
  // Calculate total years of relevant experience
  for (const exp of candidateExp) {
    if (exp.startDate && exp.title) {
      const years = calculateYearsFromDates(exp.startDate, exp.endDate);
      
      // Check if experience is relevant
      if (isRelevantExperience(exp, jobDescription)) {
        totalYears += years;
        evidence.push(`${exp.title} at ${exp.company || 'Unknown'}: ${years} years`);
      }
    }
  }
  
  // Use tanh curve to reduce over-credit for excessive experience
  let score = 0;
  if (minRequired > 0) {
    const ratio = totalYears / minRequired;
    score = Math.tanh(ratio) * 100;
  } else {
    // If no minimum specified, score based on absolute years
    score = Math.min(100, (totalYears / 5) * 100); // 5+ years = 100%
  }
  
  return { score, evidence };
}

function calculateYearsFromDates(startDate: string, endDate?: string): number {
  const start = new Date(startDate);
  const end = endDate && endDate.toLowerCase() !== 'present' ? new Date(endDate) : new Date();
  
  if (isNaN(start.getTime())) return 0;
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
  
  return Math.round(diffYears * 10) / 10; // Round to 1 decimal place
}

function isRelevantExperience(experience: any, jobDescription: JobDescription): boolean {
  const expTitle = (experience.title || '').toLowerCase();
  const expDescription = (experience.description || []).join(' ').toLowerCase();
  const jdTitle = (jobDescription.title || '').toLowerCase();
  const jdSkills = [...(jobDescription.requiredSkills || []), ...(jobDescription.niceToHaveSkills || [])].map(s => s.toLowerCase());
  
  // Check if title similarity
  if (calculateStringSimilarity(expTitle, jdTitle) > 0.6) {
    return true;
  }
  
  // Check if experience mentions relevant technologies
  const relevantSkillCount = jdSkills.filter(skill => 
    expTitle.includes(skill) || expDescription.includes(skill)
  ).length;
  
  return relevantSkillCount >= Math.min(2, jdSkills.length * 0.3);
}

function calculateSemanticScore(candidate: Candidate, jobDescription: JobDescription): { score: number; evidence: string[] } {
  if (!candidate.embeddings || !jobDescription.embeddings || 
      candidate.embeddings.length === 0 || jobDescription.embeddings.length === 0) {
    return { score: 0, evidence: ['No embeddings available for semantic comparison'] };
  }
  
  try {
    const similarity = calculateCosineSimilarity(candidate.embeddings, jobDescription.embeddings);
    const score = Math.max(0, Math.min(100, similarity * 100));
    
    return {
      score,
      evidence: [`Semantic similarity: ${(similarity * 100).toFixed(1)}%`]
    };
  } catch (error) {
    console.error('Error calculating semantic similarity:', error);
    return { score: 0, evidence: ['Error in semantic comparison'] };
  }
}

function calculateBonusScore(candidate: Candidate, jobDescription: JobDescription): { score: number; evidence: string[] } {
  let bonusPoints = 0;
  const evidence: string[] = [];
  
  // Location match bonus
  if (jobDescription.location && candidate.parsedData) {
    const candidateLocation = extractLocationFromCandidate(candidate);
    if (candidateLocation && isLocationMatch(candidateLocation, jobDescription.location)) {
      bonusPoints += 5;
      evidence.push(`Location match: ${candidateLocation}`);
    }
  }
  
  // Remote work preference
  if (jobDescription.location?.toLowerCase().includes('remote')) {
    bonusPoints += 3;
    evidence.push('Remote work opportunity');
  }
  
  // Education bonus (for senior roles)
  if (jobDescription.seniority?.toLowerCase().includes('senior') && candidate.education) {
    const hasAdvancedDegree = (candidate.education as any[]).some(edu => 
      edu.degree?.toLowerCase().includes('master') || 
      edu.degree?.toLowerCase().includes('phd')
    );
    if (hasAdvancedDegree) {
      bonusPoints += 3;
      evidence.push('Advanced degree for senior role');
    }
  }
  
  return { score: bonusPoints, evidence };
}

function extractLocationFromCandidate(candidate: Candidate): string | null {
  // This would typically extract from contact info or experience
  const content = candidate.content || '';
  const locationRegex = /(.*(?:,\s*[A-Z]{2})|.*(?:,\s*[A-Za-z\s]+))/;
  const match = content.match(locationRegex);
  return match ? match[1] : null;
}

function isLocationMatch(candidateLocation: string, jdLocation: string): boolean {
  const candidate = candidateLocation.toLowerCase();
  const jd = jdLocation.toLowerCase();
  
  // Simple location matching - in production, use geocoding
  return candidate.includes(jd) || jd.includes(candidate) ||
         (jd.includes('remote') || jd.includes('anywhere'));
}

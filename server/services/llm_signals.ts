import { openai } from "../openai";

export interface LLMSignals {
  leadershipScore: number; // 0-1 scale
  explanation: string;
  evidence: string[];
}

export async function generateLLMSignals(content: string, scores?: any): Promise<LLMSignals> {
  try {
    // Leadership signal extraction
    const leadershipSignal = await extractLeadershipSignals(content);
    
    // Generate explanation if scores provided
    let explanation = '';
    if (scores) {
      explanation = await generateExplanation(content, scores);
    }
    
    return {
      leadershipScore: leadershipSignal.leadershipScore,
      explanation,
      evidence: leadershipSignal.evidence
    };
    
  } catch (error) {
    console.error('Error generating LLM signals:', error);
    return {
      leadershipScore: 0,
      explanation: 'Unable to generate explanation due to processing error',
      evidence: []
    };
  }
}

async function extractLeadershipSignals(content: string): Promise<{ leadershipScore: number; evidence: string[] }> {
  const prompt = `From the text below, extract evidence of leadership scope with numeric qualifiers (team size, budget, cross-functional initiatives, OKR ownership). Return JSON with leadership_score(0-1), evidence (verbatim snippets). If none, return 0.

Text: ${content.substring(0, 2000)}`;

  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      leadershipScore: Math.max(0, Math.min(1, result.leadership_score || 0)),
      evidence: Array.isArray(result.evidence) ? result.evidence : []
    };
    
  } catch (error) {
    console.error('Error extracting leadership signals:', error);
    return { leadershipScore: 0, evidence: [] };
  }
}

async function generateExplanation(content: string, scores: any): Promise<string> {
  const prompt = `Given the sub-scores and matched evidence, write a 3-line explanation to justify the ranking. Do not invent facts.

Candidate Content: ${content.substring(0, 1500)}

Scores:
- Skills Score: ${scores.skillsScore}
- Experience Score: ${scores.experienceScore} 
- Semantic Score: ${scores.semanticScore}

Evidence: ${JSON.stringify(scores.evidence)}

Provide a concise 3-line explanation in JSON format with field "explanation".`;

  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5", 
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result.explanation || 'Explanation could not be generated.';
    
  } catch (error) {
    console.error('Error generating explanation:', error);
    return 'Unable to generate detailed explanation.';
  }
}

export async function synthesizeJDResponsibilities(content: string): Promise<string> {
  const prompt = `Summarise the job responsibilities into 3–5 bullets focusing on outcomes and required behaviours. Output 3-5 sentences max.

Job Description: ${content.substring(0, 2000)}`;

  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }]
    });

    return response.choices[0].message.content || 'Could not synthesize responsibilities.';
    
  } catch (error) {
    console.error('Error synthesizing JD responsibilities:', error);
    return 'Could not synthesize responsibilities.';
  }
}

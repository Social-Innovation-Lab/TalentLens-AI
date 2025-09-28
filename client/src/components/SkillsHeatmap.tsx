import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Candidate, CandidateScore } from '@shared/schema';

interface SkillsHeatmapProps {
  candidate: Candidate;
  scores?: CandidateScore;
  jobSkills?: string[];
}

export default function SkillsHeatmap({ candidate, scores, jobSkills }: SkillsHeatmapProps) {

  // Create skill match data from real candidate skills and job requirements
  const candidateSkills = candidate.skills || [];
  const requiredSkills = jobSkills || [];
  
  // Calculate skill matches
  const skillsData = candidateSkills.slice(0, 8).map((skill) => {
    const isRequired = requiredSkills.some(reqSkill => 
      reqSkill.toLowerCase().includes(skill.toLowerCase()) || 
      skill.toLowerCase().includes(reqSkill.toLowerCase())
    );
    
    // Calculate match percentage based on evidence from scores
    let matchPercent = 70; // Base score
    
    if (scores?.evidence) {
      const evidence = scores.evidence as any;
      const matchedSkills = evidence.matchedSkills || [];
      const skillInEvidence = matchedSkills.some((evidenceSkill: string) => 
        evidenceSkill.toLowerCase().includes(skill.toLowerCase())
      );
      
      if (skillInEvidence) {
        matchPercent = isRequired ? 88 : 82;
      } else if (isRequired) {
        matchPercent = 75;
      }
    }
    
    return {
      skill,
      percentage: Math.round(matchPercent),
      isRequired,
    };
  });

  // Sort by match percentage and required status
  skillsData.sort((a, b) => {
    if (a.isRequired && !b.isRequired) return -1;
    if (!a.isRequired && b.isRequired) return 1;
    return b.percentage - a.percentage;
  });

  const getSkillColor = (percentage: number, isRequired: boolean) => {
    if (percentage >= 90) return 'bg-chart-2';
    if (percentage >= 80) return 'bg-chart-1';
    if (percentage >= 70) return 'bg-chart-3';
    if (percentage >= 60) return 'bg-chart-4';
    return 'bg-muted';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills Match Heatmap</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3" data-testid="skills-heatmap">
          {skillsData.slice(0, 6).map((skillData, index) => (
            <div key={index} className="flex items-center space-x-3">
              <span className="text-sm font-medium text-foreground w-20 truncate" title={skillData.skill}>
                {skillData.skill}
              </span>
              <div className="flex-1">
                <Progress 
                  value={skillData.percentage} 
                  className="h-2"
                  data-testid={`skill-progress-${index}`}
                />
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-xs text-muted-foreground w-8">
                  {skillData.percentage}%
                </span>
                {skillData.isRequired && (
                  <span className="text-xs bg-primary/10 text-primary px-1 rounded">
                    Req
                  </span>
                )}
              </div>
            </div>
          ))}
          
          {skillsData.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No skill matches found for this candidate.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

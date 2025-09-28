import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Play } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';

interface AnalysisConfig {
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

interface AnalysisControlsProps {
  onAnalysisComplete: (analysisId: string) => void;
}

export default function AnalysisControls({ onAnalysisComplete }: AnalysisControlsProps) {
  const [selectedJdId, setSelectedJdId] = useState<string>('');
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([]);
  const [config, setConfig] = useState<AnalysisConfig>({
    weights: {
      skills: 0.35,
      experience: 0.25,
      semantic: 0.30,
      leadership: 0.10,
    },
    filters: {
      minExperience: undefined,
      location: undefined,
    },
    options: {
      includeLLMSignals: true,
      generateExplanations: true,
      heuristicOnly: false,
    },
  });

  // Fetch job descriptions
  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ['/api/job-descriptions'],
  });

  // Fetch candidates
  const { data: candidates = [] } = useQuery({
    queryKey: ['/api/candidates'],
  });

  // Run analysis mutation
  const runAnalysisMutation = useMutation({
    mutationFn: async () => {
      if (!selectedJdId || selectedCandidateIds.length === 0) {
        throw new Error('Please select a job description and at least one candidate');
      }

      const response = await apiRequest('POST', '/api/analyse/run', {
        jdId: selectedJdId,
        candidateIds: selectedCandidateIds,
        config,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Analysis Started",
        description: "Your analysis is being processed. Results will appear shortly.",
      });
      onAnalysisComplete(data.analysisId);
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCandidateToggle = (candidateId: string, checked: boolean) => {
    if (checked) {
      setSelectedCandidateIds(prev => [...prev, candidateId]);
    } else {
      setSelectedCandidateIds(prev => prev.filter(id => id !== candidateId));
    }
  };

  const canRunAnalysis = selectedJdId && selectedCandidateIds.length > 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Analysis Configuration</CardTitle>
          <Button
            onClick={() => runAnalysisMutation.mutate()}
            disabled={!canRunAnalysis || runAnalysisMutation.isPending}
            data-testid="button-run-analysis"
          >
            <Play className="w-4 h-4 mr-2" />
            {runAnalysisMutation.isPending ? 'Running...' : 'Run Analysis'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Job Description Selection */}
          <div className="space-y-4">
            <div>
              <Label>Job Description</Label>
              <Select value={selectedJdId} onValueChange={setSelectedJdId} data-testid="select-job-description">
                <SelectTrigger>
                  <SelectValue placeholder="Select JD" />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(jobDescriptions) && jobDescriptions.map((jd: any) => (
                    <SelectItem key={jd.id} value={jd.id}>
                      {jd.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Candidates ({selectedCandidateIds.length} selected)</Label>
              <div className="max-h-32 overflow-y-auto space-y-2 border rounded-md p-2">
                {Array.isArray(candidates) && candidates.map((candidate: any) => (
                  <div key={candidate.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`candidate-${candidate.id}`}
                      checked={selectedCandidateIds.includes(candidate.id)}
                      onCheckedChange={(checked) => handleCandidateToggle(candidate.id, !!checked)}
                      data-testid={`checkbox-candidate-${candidate.id}`}
                    />
                    <Label htmlFor={`candidate-${candidate.id}`} className="text-sm">
                      {candidate.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Scoring Weights */}
          <div>
            <Label className="block text-sm font-medium text-foreground mb-2">Scoring Weights</Label>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Skills Match</span>
                <span className="text-sm font-medium">{Math.round(config.weights.skills * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Experience</span>
                <span className="text-sm font-medium">{Math.round(config.weights.experience * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Semantic Match</span>
                <span className="text-sm font-medium">{Math.round(config.weights.semantic * 100)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Leadership</span>
                <span className="text-sm font-medium">{Math.round(config.weights.leadership * 100)}%</span>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div>
            <Label className="block text-sm font-medium text-foreground mb-2">Filters</Label>
            <div className="space-y-2">
              <Input
                type="number"
                placeholder="Min years experience"
                value={config.filters.minExperience || ''}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  filters: {
                    ...prev.filters,
                    minExperience: e.target.value ? parseInt(e.target.value) : undefined
                  }
                }))}
                data-testid="input-min-experience"
              />
              <Select
                value={config.filters.location || 'any'}
                onValueChange={(value) => setConfig(prev => ({
                  ...prev,
                  filters: {
                    ...prev.filters,
                    location: value === 'any' ? undefined : value
                  }
                }))}
                data-testid="select-location-filter"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Any location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any location</SelectItem>
                  <SelectItem value="remote">Remote only</SelectItem>
                  <SelectItem value="onsite">On-site only</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Options */}
          <div>
            <Label className="block text-sm font-medium text-foreground mb-2">Options</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-llm"
                  checked={config.options.includeLLMSignals}
                  onCheckedChange={(checked) => setConfig(prev => ({
                    ...prev,
                    options: {
                      ...prev.options,
                      includeLLMSignals: !!checked
                    }
                  }))}
                  data-testid="checkbox-include-llm"
                />
                <Label htmlFor="include-llm" className="text-sm">Include LLM signals</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="generate-explanations"
                  checked={config.options.generateExplanations}
                  onCheckedChange={(checked) => setConfig(prev => ({
                    ...prev,
                    options: {
                      ...prev.options,
                      generateExplanations: !!checked
                    }
                  }))}
                  data-testid="checkbox-generate-explanations"
                />
                <Label htmlFor="generate-explanations" className="text-sm">Generate explanations</Label>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

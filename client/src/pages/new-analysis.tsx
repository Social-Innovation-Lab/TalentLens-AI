import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Plus, Users, Briefcase, Play, Settings, ArrowRight } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Badge } from '@/components/ui/badge';

export default function NewAnalysis() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Form state
  const [selectedJdId, setSelectedJdId] = useState<string>('');
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([]);
  
  // Analysis configuration state
  const [skillsWeight, setSkillsWeight] = useState(35);
  const [experienceWeight, setExperienceWeight] = useState(25);
  const [semanticWeight, setSemanticWeight] = useState(30);
  const [leadershipWeight, setLeadershipWeight] = useState(10);
  const [includeLLMSignals, setIncludeLLMSignals] = useState(true);
  const [generateExplanations, setGenerateExplanations] = useState(true);
  const [heuristicOnly, setHeuristicOnly] = useState(false);

  // Data fetching
  const { data: candidates = [] } = useQuery({
    queryKey: ['/api/candidates'],
  });

  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ['/api/job-descriptions'],
  });

  // Analysis mutation
  const runAnalysisMutation = useMutation({
    mutationFn: async (analysisData: any) => {
      const res = await apiRequest('POST', '/api/analyse/run', analysisData);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/analyse'] });
      toast({
        title: "Analysis Started",
        description: `Analysis ${data.analysisId} is now processing. You can view progress in Analytics.`,
      });
      setLocation('/analytics');
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed to Start",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const selectedJd = Array.isArray(jobDescriptions) ? jobDescriptions.find((jd: any) => jd.id === selectedJdId) : null;
  const selectedCandidates = Array.isArray(candidates) ? (candidates as any[]).filter((c: any) => selectedCandidateIds.includes(c.id)) : [];

  const handleCandidateToggle = (candidateId: string) => {
    setSelectedCandidateIds(prev => 
      prev.includes(candidateId) 
        ? prev.filter(id => id !== candidateId)
        : [...prev, candidateId]
    );
  };

  const handleSelectAllCandidates = () => {
    const candidatesArray = Array.isArray(candidates) ? candidates as any[] : [];
    if (selectedCandidateIds.length === candidatesArray.length) {
      setSelectedCandidateIds([]);
    } else {
      setSelectedCandidateIds(candidatesArray.map((c: any) => c.id));
    }
  };

  const handleRunAnalysis = () => {
    if (!selectedJdId) {
      toast({
        title: "Job Description Required",
        description: "Please select a job description to analyze against.",
        variant: "destructive",
      });
      return;
    }

    if (selectedCandidateIds.length === 0) {
      toast({
        title: "Candidates Required",
        description: "Please select at least one candidate to analyze.",
        variant: "destructive",
      });
      return;
    }

    const config = {
      weights: {
        skills: skillsWeight / 100,
        experience: experienceWeight / 100,
        semantic: semanticWeight / 100,
        leadership: leadershipWeight / 100,
      },
      filters: {},
      options: {
        includeLLMSignals,
        generateExplanations,
        heuristicOnly,
      },
    };

    runAnalysisMutation.mutate({
      jdId: selectedJdId,
      candidateIds: selectedCandidateIds,
      config,
    });
  };

  const totalWeight = skillsWeight + experienceWeight + semanticWeight + leadershipWeight;
  const isValidWeights = totalWeight === 100;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">New Analysis</h1>
              <p className="text-sm text-muted-foreground">Create a new candidate matching analysis</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-sm">
                Step-by-step Setup
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* Step 1: Job Description Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5" />
                <span>Step 1: Select Job Description</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Choose Job Description</Label>
                    <Select value={selectedJdId} onValueChange={setSelectedJdId}>
                      <SelectTrigger data-testid="select-job-description">
                        <SelectValue placeholder="Select a job description to analyze against" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(jobDescriptions) && jobDescriptions.map((jd: any) => (
                          <SelectItem key={jd.id} value={jd.id}>
                            {jd.title} ({jd.filename})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {selectedJd && (
                    <div className="space-y-2">
                      <Label>Job Description Preview</Label>
                      <div className="p-3 bg-muted rounded-md">
                        <p className="font-medium text-sm">{selectedJd.title}</p>
                        <p className="text-xs text-muted-foreground">{selectedJd.location}</p>
                        <p className="text-xs text-muted-foreground">
                          {selectedJd.requiredSkills?.length || 0} required skills • 
                          {selectedJd.minExperience || 0} years experience
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Candidate Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Step 2: Select Candidates ({selectedCandidateIds.length} selected)</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleSelectAllCandidates}
                  data-testid="button-select-all-candidates"
                >
                  {selectedCandidateIds.length === (Array.isArray(candidates) ? (candidates as any[]).length : 0) ? 'Deselect All' : 'Select All'}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {Array.isArray(candidates) && candidates.length > 0 ? (
                  candidates.map((candidate: any) => (
                    <div key={candidate.id} className="flex items-center space-x-3 p-3 border border-border rounded-md">
                      <Checkbox
                        checked={selectedCandidateIds.includes(candidate.id)}
                        onCheckedChange={() => handleCandidateToggle(candidate.id)}
                        data-testid={`checkbox-candidate-${candidate.id}`}
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{candidate.name}</p>
                        <p className="text-xs text-muted-foreground">{candidate.filename}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          {candidate.skills && candidate.skills.length > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              {candidate.skills.length} skills
                            </Badge>
                          )}
                          {candidate.experience && Array.isArray(candidate.experience) && (
                            <Badge variant="secondary" className="text-xs">
                              {candidate.experience.length} experiences
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No candidates uploaded yet</p>
                    <p className="text-xs">Upload some CVs to get started</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Step 3: Analysis Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Step 3: Configure Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Scoring Weights */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Scoring Weights (Total: {totalWeight}%)</Label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-sm">Skills Match</Label>
                        <span className="text-sm text-muted-foreground">{skillsWeight}%</span>
                      </div>
                      <Slider
                        value={[skillsWeight]}
                        onValueChange={([value]) => setSkillsWeight(value)}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-sm">Experience Match</Label>
                        <span className="text-sm text-muted-foreground">{experienceWeight}%</span>
                      </div>
                      <Slider
                        value={[experienceWeight]}
                        onValueChange={([value]) => setExperienceWeight(value)}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-sm">Semantic Similarity</Label>
                        <span className="text-sm text-muted-foreground">{semanticWeight}%</span>
                      </div>
                      <Slider
                        value={[semanticWeight]}
                        onValueChange={([value]) => setSemanticWeight(value)}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-sm">Leadership Signals</Label>
                        <span className="text-sm text-muted-foreground">{leadershipWeight}%</span>
                      </div>
                      <Slider
                        value={[leadershipWeight]}
                        onValueChange={([value]) => setLeadershipWeight(value)}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {!isValidWeights && (
                  <p className="text-sm text-destructive">
                    Weights must total 100%. Current total: {totalWeight}%
                  </p>
                )}
              </div>

              {/* Analysis Options */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Analysis Options</Label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={includeLLMSignals}
                      onCheckedChange={(checked) => setIncludeLLMSignals(!!checked)}
                      data-testid="checkbox-include-llm"
                    />
                    <Label className="text-sm">Include AI Leadership Signals</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={generateExplanations}
                      onCheckedChange={(checked) => setGenerateExplanations(!!checked)}
                      data-testid="checkbox-generate-explanations"
                    />
                    <Label className="text-sm">Generate AI Explanations</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={heuristicOnly}
                      onCheckedChange={(checked) => setHeuristicOnly(!!checked)}
                      data-testid="checkbox-heuristic-only"
                    />
                    <Label className="text-sm">Heuristic-Only Mode (Faster)</Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analysis Summary & Run Button */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Play className="w-5 h-5" />
                <span>Ready to Run Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-md">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      {selectedJd ? 1 : 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Job Description</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      {selectedCandidateIds.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Candidates</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      ~{Math.ceil(selectedCandidateIds.length * 2)}s
                    </div>
                    <div className="text-sm text-muted-foreground">Est. Time</div>
                  </div>
                </div>

                <Button
                  onClick={handleRunAnalysis}
                  disabled={!selectedJdId || selectedCandidateIds.length === 0 || !isValidWeights || runAnalysisMutation.isPending}
                  className="w-full"
                  size="lg"
                  data-testid="button-run-analysis"
                >
                  {runAnalysisMutation.isPending ? (
                    <>Processing Analysis...</>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Run Analysis
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
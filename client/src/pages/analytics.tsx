import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, TrendingUp, Users, Briefcase, Award, Eye } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useQuery } from '@tanstack/react-query';
import RadarChart from '@/components/RadarChart';
import SkillsHeatmap from '@/components/SkillsHeatmap';
import ExperienceTimeline from '@/components/ExperienceTimeline';

export default function Analytics() {
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string>('');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('');

  const { data: analyses = [] } = useQuery({
    queryKey: ['/api/analyse'],
  });

  const { data: analysisData } = useQuery({
    queryKey: ['/api/analyse', selectedAnalysisId],
    enabled: !!selectedAnalysisId,
  });

  const { data: candidates = [] } = useQuery({
    queryKey: ['/api/candidates'],
  });

  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ['/api/job-descriptions'],
  });

  const completedAnalyses = Array.isArray(analyses) ? analyses.filter((analysis: any) => analysis.status === 'completed') : [];
  const analysisResults = analysisData && 'results' in analysisData ? analysisData.results as any[] : [];
  const selectedCandidate = selectedCandidateId ? analysisResults.find(r => r.candidate?.id === selectedCandidateId) : null;

  // Analytics metrics
  const totalCandidates = Array.isArray(candidates) ? candidates.length : 0;
  const totalJDs = Array.isArray(jobDescriptions) ? jobDescriptions.length : 0;
  const totalAnalyses = completedAnalyses.length;
  
  const avgScore = analysisResults.length > 0 
    ? Math.round(analysisResults.reduce((sum, r) => sum + (r.score?.overall || 0), 0) / analysisResults.length)
    : 0;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Analytics Dashboard</h1>
              <p className="text-sm text-muted-foreground">Performance insights and candidate analysis visualization</p>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-total-candidates">{totalCandidates}</div>
                <p className="text-xs text-muted-foreground">Uploaded CVs</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Job Descriptions</CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-total-jds">{totalJDs}</div>
                <p className="text-xs text-muted-foreground">Active positions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Analyses</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-total-analyses">{totalAnalyses}</div>
                <p className="text-xs text-muted-foreground">Matching sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Match Score</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="metric-avg-score">{avgScore}%</div>
                <p className="text-xs text-muted-foreground">Overall compatibility</p>
              </CardContent>
            </Card>
          </div>

          {/* Analysis Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Analysis Visualization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Analysis</label>
                  <Select value={selectedAnalysisId} onValueChange={setSelectedAnalysisId}>
                    <SelectTrigger data-testid="select-analysis">
                      <SelectValue placeholder="Choose analysis to visualize" />
                    </SelectTrigger>
                    <SelectContent>
                      {completedAnalyses.map((analysis: any) => (
                        <SelectItem key={analysis.id} value={analysis.id}>
                          Analysis from {new Date(analysis.createdAt).toLocaleDateString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {analysisResults.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Select Candidate</label>
                    <Select value={selectedCandidateId} onValueChange={setSelectedCandidateId}>
                      <SelectTrigger data-testid="select-candidate">
                        <SelectValue placeholder="Choose candidate to analyze" />
                      </SelectTrigger>
                      <SelectContent>
                        {analysisResults.map((result: any) => (
                          <SelectItem key={result.candidate.id} value={result.candidate.id}>
                            {result.candidate.name} (Score: {Math.round(result.score.overall)}%)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Analysis Results Summary */}
          {analysisData && 'results' in analysisData && (
            <Card>
              <CardHeader>
                <CardTitle>Analysis Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-chart-1" />
                      <span className="text-sm font-medium">Total Candidates</span>
                    </div>
                    <div className="text-2xl font-bold" data-testid="analysis-total-candidates">
                      {analysisResults.length}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4 text-chart-2" />
                      <span className="text-sm font-medium">Qualified Matches (≥70%)</span>
                    </div>
                    <div className="text-2xl font-bold text-chart-2" data-testid="analysis-qualified-matches">
                      {analysisResults.filter(r => r.score?.overall >= 70).length}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="w-4 h-4 text-chart-3" />
                      <span className="text-sm font-medium">Average Score</span>
                    </div>
                    <div className="text-2xl font-bold text-chart-3" data-testid="analysis-avg-score">
                      {Math.round(analysisResults.reduce((sum, r) => sum + (r.score?.overall || 0), 0) / analysisResults.length)}%
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Visual Analytics Components */}
          {selectedCandidate && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <RadarChart 
                candidate={selectedCandidate.candidate} 
                scores={selectedCandidate.score} 
              />
              <SkillsHeatmap 
                candidate={selectedCandidate.candidate} 
                scores={selectedCandidate.score}
                jobSkills={analysisData && 'jobDescription' in analysisData ? (analysisData.jobDescription as any)?.requiredSkills || [] : []}
              />
              <ExperienceTimeline 
                candidate={selectedCandidate.candidate} 
              />
            </div>
          )}

          {/* Empty State */}
          {completedAnalyses.length === 0 && (
            <div className="text-center py-16">
              <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Analytics Data Yet</h3>
              <p className="text-muted-foreground mb-6">
                Run some candidate analyses to see performance insights and visualization here
              </p>
              <Button data-testid="button-go-dashboard">
                <Eye className="w-4 h-4 mr-2" />
                Go to Dashboard
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import FileUpload from '@/components/FileUpload';
import AnalysisControls from '@/components/AnalysisControls';
import ResultsOverview from '@/components/ResultsOverview';
import CandidateTable from '@/components/CandidateTable';
import RadarChart from '@/components/RadarChart';
import SkillsHeatmap from '@/components/SkillsHeatmap';
import ExperienceTimeline from '@/components/ExperienceTimeline';
import { Button } from '@/components/ui/button';
import { Download, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { Candidate, CandidateScore, JobDescription } from '@shared/schema';

export default function Dashboard() {
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<{
    candidate: Candidate;
    scores?: CandidateScore;
  } | null>(null);

  // Fetch analysis data when analysis ID is available
  const { data: analysisData } = useQuery({
    queryKey: ['/api/analyse', currentAnalysisId],
    enabled: !!currentAnalysisId,
  });

  const handleAnalysisComplete = (analysisId: string) => {
    setCurrentAnalysisId(analysisId);
    setSelectedCandidate(null); // Clear selection when starting new analysis
  };

  const handleCandidateSelect = (candidateId: string) => {
    // Find the candidate and their scores from analysis results
    if (analysisData && typeof analysisData === 'object' && 'results' in analysisData) {
      const result = (analysisData.results as any[]).find((r: any) => r.candidate?.id === candidateId);
      if (result) {
        setSelectedCandidate({
          candidate: result.candidate,
          scores: result.score
        });
      }
    }
  };

  // Extract job skills from analysis data for heatmap
  const jobSkills = (analysisData && typeof analysisData === 'object' && 'jobDescription' in analysisData) 
    ? (analysisData.jobDescription as any)?.requiredSkills || []
    : [];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Talent Matching Dashboard</h1>
              <p className="text-sm text-muted-foreground">AI-powered candidate ranking and analysis</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="secondary" 
                data-testid="button-export"
                onClick={() => currentAnalysisId && window.open(`/api/export/csv?analysisId=${currentAnalysisId}`)}
                disabled={!currentAnalysisId}
              >
                <Download className="w-4 h-4 mr-2" />
                Export Results
              </Button>
              <Button data-testid="button-new-analysis">
                <Plus className="w-4 h-4 mr-2" />
                New Analysis
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* File Upload Section */}
          <FileUpload />

          {/* Analysis Controls */}
          <AnalysisControls onAnalysisComplete={handleAnalysisComplete} />

          {/* Results Overview */}
          {currentAnalysisId && <ResultsOverview analysisId={currentAnalysisId} />}

          {/* Main Results Dashboard */}
          {currentAnalysisId && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Candidate Rankings Table */}
              <div className="xl:col-span-2">
                <CandidateTable 
                  analysisId={currentAnalysisId} 
                  onCandidateSelect={handleCandidateSelect}
                />
              </div>

              {/* Analytics Panel */}
              <div className="space-y-6">
                {selectedCandidate && (
                  <>
                    <RadarChart 
                      candidate={selectedCandidate.candidate} 
                      scores={selectedCandidate.scores} 
                    />
                    <SkillsHeatmap 
                      candidate={selectedCandidate.candidate} 
                      scores={selectedCandidate.scores}
                      jobSkills={jobSkills}
                    />
                    <ExperienceTimeline candidate={selectedCandidate.candidate} />
                  </>
                )}
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <div className="bg-card border-t border-border px-6 py-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span>© 2024 TalentLens. All rights reserved.</span>
              <a href="#" className="hover:text-foreground">Data Processing Notice</a>
              <span>Data retention: 30 days</span>
            </div>
            <div className="flex items-center space-x-2">
              <span>Status:</span>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-chart-2 rounded-full"></div>
                <span>Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
import { Card, CardContent } from '@/components/ui/card';
import { Download, Plus, TrendingUp, Users, Briefcase, Clock, ArrowUpRight, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import type { Candidate, CandidateScore } from '@shared/schema';

const statsData = [
  { 
    label: 'Total Candidates', 
    value: '0', 
    change: '+12%', 
    icon: Users, 
    gradient: 'from-violet-500 to-purple-600',
    bgGradient: 'from-violet-500/10 to-purple-600/10'
  },
  { 
    label: 'Active Jobs', 
    value: '0', 
    change: '+5%', 
    icon: Briefcase, 
    gradient: 'from-emerald-500 to-teal-600',
    bgGradient: 'from-emerald-500/10 to-teal-600/10'
  },
  { 
    label: 'Analyses Run', 
    value: '0', 
    change: '+28%', 
    icon: TrendingUp, 
    gradient: 'from-orange-500 to-amber-600',
    bgGradient: 'from-orange-500/10 to-amber-600/10'
  },
  { 
    label: 'Avg. Match Score', 
    value: '0%', 
    change: '+8%', 
    icon: Sparkles, 
    gradient: 'from-pink-500 to-rose-600',
    bgGradient: 'from-pink-500/10 to-rose-600/10'
  },
];

export default function Dashboard() {
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<{
    candidate: Candidate;
    scores?: CandidateScore;
  } | null>(null);

  const { data: candidates = [] } = useQuery({ queryKey: ['/api/candidates'] });
  const { data: jobDescriptions = [] } = useQuery({ queryKey: ['/api/job-descriptions'] });
  const { data: analyses = [] } = useQuery({ queryKey: ['/api/analyse'] });

  const { data: analysisData } = useQuery({
    queryKey: ['/api/analyse', currentAnalysisId],
    enabled: !!currentAnalysisId,
  });

  const handleAnalysisComplete = (analysisId: string) => {
    setCurrentAnalysisId(analysisId);
    setSelectedCandidate(null);
  };

  const handleCandidateSelect = (candidateId: string) => {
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

  const jobSkills = (analysisData && typeof analysisData === 'object' && 'jobDescription' in analysisData) 
    ? (analysisData.jobDescription as any)?.requiredSkills || []
    : [];

  const stats = [
    { ...statsData[0], value: Array.isArray(candidates) ? candidates.length.toString() : '0' },
    { ...statsData[1], value: Array.isArray(jobDescriptions) ? jobDescriptions.length.toString() : '0' },
    { ...statsData[2], value: Array.isArray(analyses) ? analyses.length.toString() : '0' },
    { ...statsData[3], value: '85%' },
  ];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="glass border-b border-border/50 px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back<span className="gradient-text">!</span>
              </h1>
              <p className="text-muted-foreground mt-1">
                Here's what's happening with your talent pipeline today.
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                className="rounded-xl border-border/50 hover:bg-accent"
                data-testid="button-export"
                onClick={() => currentAnalysisId && window.open(`/api/export/csv?analysisId=${currentAnalysisId}`)}
                disabled={!currentAnalysisId}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Link href="/new-analysis">
                <Button className="rounded-xl gradient-primary border-0 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all" data-testid="button-new-analysis">
                  <Plus className="w-4 h-4 mr-2" />
                  New Analysis
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className={`overflow-hidden border-0 shadow-card hover-lift bg-gradient-to-br ${stat.bgGradient}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                        <p className="text-3xl font-bold mt-2 text-foreground">{stat.value}</p>
                        <div className="flex items-center mt-2 text-sm">
                          <ArrowUpRight className="w-4 h-4 text-emerald-500 mr-1" />
                          <span className="text-emerald-500 font-medium">{stat.change}</span>
                          <span className="text-muted-foreground ml-1">vs last month</span>
                        </div>
                      </div>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-0 shadow-card overflow-hidden">
              <CardContent className="p-0">
                <div className="p-6 border-b border-border/50">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Upload className="w-5 h-5 mr-2 text-primary" />
                    Quick Upload
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Upload CVs and job descriptions to get started
                  </p>
                </div>
                <div className="p-6">
                  <FileUpload />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-card overflow-hidden">
              <CardContent className="p-0">
                <div className="p-6 border-b border-border/50">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-primary" />
                    Analysis Controls
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Run AI-powered candidate matching
                  </p>
                </div>
                <div className="p-6">
                  <AnalysisControls onAnalysisComplete={handleAnalysisComplete} />
                </div>
              </CardContent>
            </Card>
          </div>

          {currentAnalysisId && <ResultsOverview analysisId={currentAnalysisId} />}

          {currentAnalysisId && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2">
                <Card className="border-0 shadow-card overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-6 border-b border-border/50">
                      <h3 className="text-lg font-semibold flex items-center">
                        <Users className="w-5 h-5 mr-2 text-primary" />
                        Candidate Rankings
                      </h3>
                    </div>
                    <CandidateTable 
                      analysisId={currentAnalysisId} 
                      onCandidateSelect={handleCandidateSelect}
                    />
                  </CardContent>
                </Card>
              </div>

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

          {!currentAnalysisId && (
            <Card className="border-0 shadow-card overflow-hidden">
              <CardContent className="py-16 text-center">
                <div className="w-20 h-20 mx-auto gradient-primary rounded-2xl flex items-center justify-center mb-6 shadow-glow">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">Ready to find top talent?</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Upload your job descriptions and candidate CVs, then run an AI-powered analysis to discover the best matches.
                </p>
                <Link href="/new-analysis">
                  <Button className="rounded-xl gradient-primary border-0 shadow-lg shadow-primary/25 px-8 py-3 h-auto text-base">
                    <Plus className="w-5 h-5 mr-2" />
                    Start New Analysis
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </main>

        <footer className="glass border-t border-border/50 px-8 py-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center space-x-6">
              <span>© 2024 TalentLens</span>
              <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
              <span className="text-xs bg-muted px-2 py-1 rounded-full">30-day data retention</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full status-pulse"></span>
              <span>All systems operational</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Upload(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
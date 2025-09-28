import { Card, CardContent } from '@/components/ui/card';
import { Users, CheckCircle, Star, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface ResultsOverviewProps {
  analysisId: string;
}

export default function ResultsOverview({ analysisId }: ResultsOverviewProps) {
  const { data: analysisData } = useQuery({
    queryKey: ['/api/analyse', analysisId],
    staleTime: 0, // Always consider data stale for real-time updates
    refetchInterval: (data) => {
      // Stop polling when analysis is complete
      return data?.analysis?.status === 'processing' ? 2000 : false;
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  if (!analysisData?.results) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const { results, summary } = analysisData;
  const processingTimeMs = analysisData.analysis.completedAt && analysisData.analysis.createdAt
    ? new Date(analysisData.analysis.completedAt).getTime() - new Date(analysisData.analysis.createdAt).getTime()
    : 0;
  const processingTimeSeconds = (processingTimeMs / 1000).toFixed(1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Candidates</p>
              <p className="text-2xl font-bold text-foreground" data-testid="stat-total-candidates">
                {summary?.totalCandidates || results?.length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-chart-1/10 rounded-full flex items-center justify-center">
              <Users className="text-chart-1 w-4 h-4" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Qualified Matches</p>
              <p className="text-2xl font-bold text-foreground" data-testid="stat-qualified-matches">
                {summary?.qualifiedMatches || results?.filter((r: any) => r.score.overall >= 70).length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-chart-2/10 rounded-full flex items-center justify-center">
              <CheckCircle className="text-chart-2 w-4 h-4" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Score</p>
              <p className="text-2xl font-bold text-foreground" data-testid="stat-avg-score">
                {summary?.avgScore ? summary.avgScore.toFixed(1) : 
                 results?.length ? (results.reduce((sum: number, r: any) => sum + r.score.overall, 0) / results.length).toFixed(1) : '0.0'}
              </p>
            </div>
            <div className="w-8 h-8 bg-chart-3/10 rounded-full flex items-center justify-center">
              <Star className="text-chart-3 w-4 h-4" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Processing Time</p>
              <p className="text-2xl font-bold text-foreground" data-testid="stat-processing-time">
                {processingTimeSeconds}s
              </p>
            </div>
            <div className="w-8 h-8 bg-chart-4/10 rounded-full flex items-center justify-center">
              <Clock className="text-chart-4 w-4 h-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

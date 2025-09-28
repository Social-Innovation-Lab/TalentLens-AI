import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Eye, Filter, ArrowUpDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

interface CandidateTableProps {
  analysisId: string;
  onCandidateSelect: (candidateId: string) => void;
}

export default function CandidateTable({ analysisId, onCandidateSelect }: CandidateTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const itemsPerPage = 10;

  const { data: analysisData, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/analyse', analysisId],
    staleTime: 0, // Always consider data stale for real-time updates
    refetchInterval: (data) => {
      // Enhanced logging for debugging
      console.log('=== POLLING DEBUG ===');
      console.log('Analysis ID:', analysisId);
      console.log('Raw data received:', data);
      console.log('Data type:', typeof data);
      console.log('Has results property:', data && 'results' in data);
      console.log('Results value:', data && 'results' in data ? (data as any).results : 'NO RESULTS PROP');
      console.log('Analysis status:', data && 'analysis' in data ? (data as any).analysis?.status : 'NO ANALYSIS');
      console.log('Status from root:', data && 'status' in data ? (data as any).status : 'NO ROOT STATUS');
      
      // Check if we have completed analysis with results
      const hasResults = data && typeof data === 'object' && 'results' in data && Array.isArray((data as any).results) && (data as any).results.length > 0;
      const analysisStatus = data && 'analysis' in data ? (data as any).analysis?.status : (data && 'status' in data ? (data as any).status : null);
      
      console.log('Computed hasResults:', hasResults);
      console.log('Computed analysisStatus:', analysisStatus);
      
      if (hasResults || analysisStatus === 'completed') {
        console.log('Analysis completed with results, stopping polling');
        return false; // Stop polling when we have results
      }
      
      if (analysisStatus === 'failed') {
        console.log('Analysis failed, stopping polling');
        return false;
      }
      
      console.log('Continuing to poll...');
      return analysisStatus === 'processing' ? 2000 : 3000; // Poll every 2s for processing, 3s for others
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Candidate Rankings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Improved results detection
  const hasResults = analysisData && typeof analysisData === 'object' && 'results' in analysisData && Array.isArray((analysisData as any).results) && (analysisData as any).results.length > 0;
  const analysisStatus = (analysisData && typeof analysisData === 'object' && 'analysis' in analysisData) ? (analysisData as any).analysis?.status : ((analysisData && typeof analysisData === 'object' && 'status' in analysisData) ? (analysisData as any).status : null);
  
  console.log('=== RENDER DEBUG ===');
  console.log('Analysis ID:', analysisId);
  console.log('Analysis Data:', analysisData);
  console.log('Has Results:', hasResults);
  console.log('Analysis Status:', analysisStatus);
  console.log('Is Loading:', isLoading);
  console.log('Error:', error);
  
  if (!hasResults) {
    // Enhanced debugging for the issue
    console.log('No results detected. Full analysis data:', JSON.stringify(analysisData, null, 2));
    
    return (
      <Card>
        <CardHeader>
          <CardTitle>Candidate Rankings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {analysisStatus === 'processing' ? 'Analysis is running. Please wait for results...' : analysisStatus === 'failed' ? 'Analysis failed. Please try again.' : 'No analysis results available.'}
              {analysisData && ` Status: ${String(analysisStatus || 'unknown')}`}
            </p>
            
            {/* Debug info in development */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-4 p-2 bg-muted rounded text-xs">
                <p><strong>Debug:</strong></p>
                <p>Analysis ID: {analysisId}</p>
                <p>Has Data: {!!analysisData ? 'Yes' : 'No'}</p>
                <p>Has Results: {hasResults ? 'Yes' : 'No'}</p>
                <p>Status: {String(analysisStatus || 'Unknown')}</p>
                <p>Results Count: {(analysisData && typeof analysisData === 'object' && 'results' in analysisData) ? (analysisData as any).results?.length || 0 : 0}</p>
              </div>
            )}
            {error && (
              <p className="text-red-500 text-sm mt-2">
                Error: {error.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const results = (analysisData as any).results as any[];
  const totalPages = Math.ceil(results.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedResults = results.slice(startIndex, startIndex + itemsPerPage);

  const handleRowClick = (candidateId: string) => {
    setSelectedCandidateId(candidateId);
    onCandidateSelect(candidateId);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-chart-2';
    if (score >= 80) return 'bg-chart-1';
    if (score >= 70) return 'bg-chart-3';
    return 'bg-muted';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Candidate Rankings</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" data-testid="button-filter">
              <Filter className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-sort">
              <ArrowUpDown className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Rank</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Candidate</th>
                <th className="text-center p-4 text-sm font-medium text-muted-foreground">Overall Score</th>
                <th className="text-center p-4 text-sm font-medium text-muted-foreground">Skills</th>
                <th className="text-center p-4 text-sm font-medium text-muted-foreground">Experience</th>
                <th className="text-center p-4 text-sm font-medium text-muted-foreground">Match</th>
                <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedResults.map((result: any, index: number) => {
                const rank = startIndex + index + 1;
                const candidate = result.candidate;
                const score = result.score;
                const isSelected = selectedCandidateId === candidate.id;

                return (
                  <tr
                    key={candidate.id}
                    className={`hover:bg-muted/30 transition-colors cursor-pointer ${
                      isSelected ? 'bg-accent' : ''
                    }`}
                    onClick={() => handleRowClick(candidate.id)}
                    data-testid={`candidate-row-${candidate.id}`}
                  >
                    <td className="p-4">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                          rank === 1
                            ? 'bg-chart-2 text-white'
                            : 'bg-muted border-2 border-border text-muted-foreground'
                        }`}
                      >
                        {rank}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary">
                            {getInitials(candidate.name)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{candidate.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {candidate.experience?.[0]?.title || 'Professional'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            rank === 1
                              ? 'bg-gradient-to-br from-chart-1 to-chart-2'
                              : rank <= 3
                              ? `${getScoreColor(score.overall)}/20 border-2 border-${getScoreColor(score.overall).replace('bg-', '')}`
                              : 'bg-muted border-2 border-border'
                          }`}
                        >
                          <span
                            className={`text-sm font-bold ${
                              rank === 1 ? 'text-white' : `text-${getScoreColor(score.overall).replace('bg-', '')}`
                            }`}
                          >
                            {Math.round(score.overall)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <Progress value={score.skills} className="w-16" />
                        <span className="text-sm font-medium text-foreground">
                          {Math.round(score.skills)}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <Progress value={score.experience} className="w-16" />
                        <span className="text-sm font-medium text-foreground">
                          {Math.round(score.experience)}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <Progress value={score.semantic} className="w-16" />
                        <span className="text-sm font-medium text-foreground">
                          {Math.round(score.semantic)}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowClick(candidate.id);
                        }}
                        data-testid={`button-view-details-${candidate.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid="pagination-info">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, results.length)} of{' '}
              {results.length} candidates
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                data-testid="button-previous-page"
              >
                Previous
              </Button>
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                    data-testid={`button-page-${pageNum}`}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                data-testid="button-next-page"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

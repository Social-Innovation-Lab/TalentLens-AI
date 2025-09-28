import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, FileText, Users, Briefcase, Calendar, CheckCircle } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useQuery } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';

export default function Exports() {
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string>('');
  const [includeScores, setIncludeScores] = useState(true);
  const [includeEvidence, setIncludeEvidence] = useState(false);
  const [includeExplanations, setIncludeExplanations] = useState(false);

  const { data: analyses = [] } = useQuery({
    queryKey: ['/api/analyse'],
  });

  const { data: candidates = [] } = useQuery({
    queryKey: ['/api/candidates'],
  });

  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ['/api/job-descriptions'],
  });

  const completedAnalyses = Array.isArray(analyses) ? analyses.filter((analysis: any) => analysis.status === 'completed') : [];

  const handleExportAnalysisCSV = () => {
    if (!selectedAnalysisId) return;
    
    const params = new URLSearchParams({
      analysisId: selectedAnalysisId,
      includeScores: includeScores.toString(),
      includeEvidence: includeEvidence.toString(),
      includeExplanations: includeExplanations.toString(),
    });
    
    window.open(`/api/export/csv?${params.toString()}`);
    
    toast({
      title: "Export Started",
      description: "Your analysis results are being downloaded as a CSV file.",
    });
  };

  const handleExportAnalysisJSON = () => {
    if (!selectedAnalysisId) return;
    
    fetch(`/api/analyse/${selectedAnalysisId}`)
      .then(response => response.json())
      .then(data => {
        const exportData = {
          analysis: data.analysis,
          jobDescription: data.jobDescription,
          results: data.results,
          summary: data.summary,
          exportedAt: new Date().toISOString(),
        };
        
        const jsonContent = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analysis_${selectedAnalysisId}_results.json`;
        a.click();
        window.URL.revokeObjectURL(url);
        
        toast({
          title: "JSON Export Complete",
          description: "Analysis results exported as JSON file.",
        });
      })
      .catch(error => {
        toast({
          title: "Export Failed",
          description: "Failed to export JSON data. Please try again.",
          variant: "destructive",
        });
      });
  };

  const handleExportAllCandidates = () => {
    const csvContent = [
      'Name,Email,Phone,Skills,Experience Count,Filename,Upload Date',
      ...Array.isArray(candidates) ? candidates.map((candidate: any) => [
        candidate.name || '',
        candidate.email || '',
        candidate.phone || '',
        (candidate.skills || []).join('; '),
        Array.isArray(candidate.experience) ? candidate.experience.length : 0,
        candidate.filename || '',
        new Date(candidate.createdAt).toLocaleDateString()
      ].map(field => `"${field}"`).join(',')) : []
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all_candidates_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast({
      title: "Candidates Exported",
      description: `Exported ${Array.isArray(candidates) ? candidates.length : 0} candidates to CSV.`,
    });
  };

  const handleExportAllJDs = () => {
    const csvContent = [
      'Title,Location,Seniority,Required Skills,Nice-to-have Skills,Min Experience,Filename,Upload Date',
      ...Array.isArray(jobDescriptions) ? jobDescriptions.map((jd: any) => [
        jd.title || '',
        jd.location || '',
        jd.seniority || '',
        (jd.requiredSkills || []).join('; '),
        (jd.niceToHaveSkills || []).join('; '),
        jd.minExperience || 0,
        jd.filename || '',
        new Date(jd.createdAt).toLocaleDateString()
      ].map(field => `"${field}"`).join(',')) : []
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all_job_descriptions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast({
      title: "Job Descriptions Exported",
      description: `Exported ${Array.isArray(jobDescriptions) ? jobDescriptions.length : 0} job descriptions to CSV.`,
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Export Center</h1>
              <p className="text-sm text-muted-foreground">Export analysis results and data in various formats</p>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* Analysis Exports */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Analysis Results Export</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Analysis</label>
                  <Select value={selectedAnalysisId} onValueChange={setSelectedAnalysisId}>
                    <SelectTrigger data-testid="select-analysis-export">
                      <SelectValue placeholder="Choose analysis to export" />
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

                <div className="space-y-2">
                  <label className="text-sm font-medium">Export Options</label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-scores"
                        checked={includeScores}
                        onCheckedChange={(checked) => setIncludeScores(!!checked)}
                      />
                      <label htmlFor="include-scores" className="text-sm">Include candidate scores</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-evidence"
                        checked={includeEvidence}
                        onCheckedChange={(checked) => setIncludeEvidence(!!checked)}
                      />
                      <label htmlFor="include-evidence" className="text-sm">Include matching evidence</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-explanations"
                        checked={includeExplanations}
                        onCheckedChange={(checked) => setIncludeExplanations(!!checked)}
                      />
                      <label htmlFor="include-explanations" className="text-sm">Include AI explanations</label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <Button 
                  onClick={handleExportAnalysisCSV}
                  disabled={!selectedAnalysisId}
                  data-testid="button-export-csv"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export as CSV
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleExportAnalysisJSON}
                  disabled={!selectedAnalysisId}
                  data-testid="button-export-json"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export as JSON
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Exports */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>All Candidates</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Export complete candidate database with profiles, skills, and experience data.
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {Array.isArray(candidates) ? candidates.length : 0} candidates available
                  </div>
                  <Button 
                    onClick={handleExportAllCandidates}
                    disabled={!Array.isArray(candidates) || candidates.length === 0}
                    data-testid="button-export-all-candidates"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5" />
                  <span>All Job Descriptions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Export complete job descriptions database with requirements and criteria.
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {Array.isArray(jobDescriptions) ? jobDescriptions.length : 0} job descriptions available
                  </div>
                  <Button 
                    onClick={handleExportAllJDs}
                    disabled={!Array.isArray(jobDescriptions) || jobDescriptions.length === 0}
                    data-testid="button-export-all-jds"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Export History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Recent Exports</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Mock recent exports - in production this would come from API */}
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-chart-2" />
                    <div>
                      <p className="font-medium text-sm">Analysis Results (CSV)</p>
                      <p className="text-xs text-muted-foreground">Today at 2:30 PM</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">15.2 KB</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-chart-2" />
                    <div>
                      <p className="font-medium text-sm">All Candidates (CSV)</p>
                      <p className="text-xs text-muted-foreground">Yesterday at 4:15 PM</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">23.7 KB</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-chart-2" />
                    <div>
                      <p className="font-medium text-sm">Analysis Results (JSON)</p>
                      <p className="text-xs text-muted-foreground">Dec 26 at 11:22 AM</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">45.1 KB</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Empty State */}
          {completedAnalyses.length === 0 && Array.isArray(candidates) && candidates.length === 0 && (
            <div className="text-center py-16">
              <Download className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Data to Export Yet</h3>
              <p className="text-muted-foreground mb-6">
                Upload some candidates and job descriptions, then run analyses to generate exportable data
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
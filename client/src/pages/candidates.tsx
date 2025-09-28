import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Users, Search, Mail, Phone, Calendar, FileText, Download } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useQuery } from '@tanstack/react-query';

export default function Candidates() {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['/api/candidates'],
  });

  const filteredCandidates = Array.isArray(candidates) ? candidates.filter((candidate: any) =>
    candidate.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (candidate.skills || []).some((skill: string) => 
      skill.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ) : [];

  const handleExportCandidates = () => {
    // Create CSV export of candidates
    const csvContent = [
      'Name,Email,Phone,Skills,Experience,Filename',
      ...filteredCandidates.map((candidate: any) => [
        candidate.name || '',
        candidate.email || '',
        candidate.phone || '',
        (candidate.skills || []).join('; '),
        Array.isArray(candidate.experience) ? candidate.experience.length : 0,
        candidate.filename || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'candidates.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Candidates</h1>
              <p className="text-sm text-muted-foreground">Manage and review uploaded candidate profiles</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search candidates..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                    data-testid="input-search-candidates"
                  />
                </div>
              </div>
              <Button 
                onClick={handleExportCandidates} 
                disabled={filteredCandidates.length === 0}
                data-testid="button-export-candidates"
              >
                <Download className="w-4 h-4 mr-2" />
                Export ({filteredCandidates.length})
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="animate-pulse space-y-2">
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded w-5/6"></div>
                      <div className="h-3 bg-muted rounded w-3/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCandidates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCandidates.map((candidate: any) => (
                <Card key={candidate.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-lg" data-testid={`candidate-name-${candidate.id}`}>
                        {candidate.name}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {candidate.filename?.split('.').pop()?.toUpperCase()}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {candidate.email && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span data-testid={`candidate-email-${candidate.id}`}>{candidate.email}</span>
                      </div>
                    )}
                    {candidate.phone && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{candidate.phone}</span>
                      </div>
                    )}
                    <div className="flex items-start space-x-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mt-0.5" />
                      <span>
                        Uploaded {new Date(candidate.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-start space-x-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4 mt-0.5" />
                      <span className="truncate">{candidate.filename}</span>
                    </div>
                    
                    {/* Skills */}
                    {candidate.skills && candidate.skills.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">Top Skills:</p>
                        <div className="flex flex-wrap gap-1">
                          {candidate.skills.slice(0, 4).map((skill: string, index: number) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {candidate.skills.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{candidate.skills.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Experience Count */}
                    {candidate.experience && Array.isArray(candidate.experience) && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>{candidate.experience.length} work experience entries</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {searchTerm ? 'No candidates found' : 'No candidates uploaded yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchTerm 
                  ? `No candidates match your search for "${searchTerm}"`
                  : 'Upload some CVs to see candidate profiles here'
                }
              </p>
              {searchTerm && (
                <Button 
                  variant="outline" 
                  onClick={() => setSearchTerm('')}
                  data-testid="button-clear-search"
                >
                  Clear Search
                </Button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
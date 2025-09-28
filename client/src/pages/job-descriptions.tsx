import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Search, MapPin, Calendar, FileText, Download, Star } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { useQuery } from '@tanstack/react-query';

export default function JobDescriptions() {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: jobDescriptions = [], isLoading } = useQuery({
    queryKey: ['/api/job-descriptions'],
  });

  const filteredJDs = Array.isArray(jobDescriptions) ? jobDescriptions.filter((jd: any) =>
    jd.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    jd.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (jd.requiredSkills || []).some((skill: string) => 
      skill.toLowerCase().includes(searchTerm.toLowerCase())
    )
  ) : [];

  const handleExportJDs = () => {
    // Create CSV export of job descriptions
    const csvContent = [
      'Title,Location,Seniority,Required Skills,Nice-to-have Skills,Min Experience,Filename',
      ...filteredJDs.map((jd: any) => [
        jd.title || '',
        jd.location || '',
        jd.seniority || '',
        (jd.requiredSkills || []).join('; '),
        (jd.niceToHaveSkills || []).join('; '),
        jd.minExperience || 0,
        jd.filename || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'job-descriptions.csv';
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
              <h1 className="text-2xl font-semibold text-foreground">Job Descriptions</h1>
              <p className="text-sm text-muted-foreground">Manage and review uploaded job requirements</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search job descriptions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                    data-testid="input-search-jds"
                  />
                </div>
              </div>
              <Button 
                onClick={handleExportJDs} 
                disabled={filteredJDs.length === 0}
                data-testid="button-export-jds"
              >
                <Download className="w-4 h-4 mr-2" />
                Export ({filteredJDs.length})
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
          ) : filteredJDs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJDs.map((jd: any) => (
                <Card key={jd.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="text-lg" data-testid={`jd-title-${jd.id}`}>
                        {jd.title}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {jd.filename?.split('.').pop()?.toUpperCase()}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {jd.location && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span data-testid={`jd-location-${jd.id}`}>{jd.location}</span>
                      </div>
                    )}
                    
                    {jd.seniority && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Star className="w-4 h-4" />
                        <span>{jd.seniority} level</span>
                      </div>
                    )}
                    
                    <div className="flex items-start space-x-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mt-0.5" />
                      <span>
                        Uploaded {new Date(jd.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="flex items-start space-x-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4 mt-0.5" />
                      <span className="truncate">{jd.filename}</span>
                    </div>

                    {/* Minimum Experience */}
                    {jd.minExperience && (
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Min Experience:</span> {jd.minExperience} years
                      </div>
                    )}
                    
                    {/* Required Skills */}
                    {jd.requiredSkills && jd.requiredSkills.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">Required Skills:</p>
                        <div className="flex flex-wrap gap-1">
                          {jd.requiredSkills.slice(0, 4).map((skill: string, index: number) => (
                            <Badge key={index} variant="default" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {jd.requiredSkills.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{jd.requiredSkills.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Nice-to-have Skills */}
                    {jd.niceToHaveSkills && jd.niceToHaveSkills.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">Nice-to-have:</p>
                        <div className="flex flex-wrap gap-1">
                          {jd.niceToHaveSkills.slice(0, 3).map((skill: string, index: number) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {jd.niceToHaveSkills.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{jd.niceToHaveSkills.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {searchTerm ? 'No job descriptions found' : 'No job descriptions uploaded yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchTerm 
                  ? `No job descriptions match your search for "${searchTerm}"`
                  : 'Upload some job descriptions to see requirements here'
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
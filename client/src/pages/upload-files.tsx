import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, Users } from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import Sidebar from '@/components/Sidebar';
import { useQuery } from '@tanstack/react-query';

export default function UploadFiles() {
  const { data: candidates = [] } = useQuery({
    queryKey: ['/api/candidates'],
  });

  const { data: jobDescriptions = [] } = useQuery({
    queryKey: ['/api/job-descriptions'],
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Upload Files</h1>
              <p className="text-sm text-muted-foreground">Upload CVs and Job Descriptions for analysis</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Users className="w-4 h-4" />
                <span className="text-sm">{Array.isArray(candidates) ? candidates.length : 0} CVs uploaded</span>
              </div>
              <div className="flex items-center space-x-2 text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span className="text-sm">{Array.isArray(jobDescriptions) ? jobDescriptions.length : 0} JDs uploaded</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 space-y-6">
          <FileUpload />
          
          {/* Recent Uploads */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Recent CV Uploads</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.isArray(candidates) && candidates.length > 0 ? (
                    candidates.slice(0, 5).map((candidate: any) => (
                      <div key={candidate.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm" data-testid={`candidate-name-${candidate.id}`}>
                            {candidate.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{candidate.filename}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(candidate.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No CVs uploaded yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Recent Job Descriptions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Array.isArray(jobDescriptions) && jobDescriptions.length > 0 ? (
                    jobDescriptions.slice(0, 5).map((jd: any) => (
                      <div key={jd.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm" data-testid={`jd-title-${jd.id}`}>
                            {jd.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{jd.filename}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(jd.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No job descriptions uploaded yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
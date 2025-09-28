import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface UploadedFile {
  id?: string;
  name: string;
  size: number;
  status: 'uploading' | 'processed' | 'failed';
  error?: string;
}

export default function FileUpload() {
  const [cvFiles, setCvFiles] = useState<UploadedFile[]>([]);
  const [jdFile, setJdFile] = useState<UploadedFile | null>(null);
  const queryClient = useQueryClient();

  // Upload CVs mutation
  const uploadCVsMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      
      const response = await apiRequest('POST', '/api/upload/cvs', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "CVs Uploaded",
        description: `Successfully processed ${data.successful} out of ${data.totalUploaded} files`,
      });
      
      // Update file statuses
      setCvFiles(prev => prev.map(file => {
        const result = data.candidates.find((c: any) => c.filename === file.name);
        if (result) {
          return {
            ...file,
            id: result.id,
            status: result.status === 'processed' ? 'processed' : 'failed',
            error: result.error
          };
        }
        return file;
      }));
      
      queryClient.invalidateQueries({ queryKey: ['/api/candidates'] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
      
      setCvFiles(prev => prev.map(file => ({ ...file, status: 'failed' })));
    }
  });

  // Upload JD mutation
  const uploadJDMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiRequest('POST', '/api/upload/jd', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Job Description Uploaded",
        description: "Successfully processed job description",
      });
      
      setJdFile(prev => prev ? {
        ...prev,
        id: data.jd.id,
        status: 'processed'
      } : null);
      
      queryClient.invalidateQueries({ queryKey: ['/api/job-descriptions'] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
      
      setJdFile(prev => prev ? { ...prev, status: 'failed' } : null);
    }
  });

  // CV dropzone
  const onDropCVs = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map(file => ({
      name: file.name,
      size: file.size,
      status: 'uploading' as const
    }));
    
    setCvFiles(prev => [...prev, ...newFiles]);
    uploadCVsMutation.mutate(acceptedFiles);
  }, [uploadCVsMutation]);

  // JD dropzone
  const onDropJD = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setJdFile({
        name: file.name,
        size: file.size,
        status: 'uploading'
      });
      uploadJDMutation.mutate(file);
    }
  }, [uploadJDMutation]);

  const cvDropzone = useDropzone({
    onDrop: onDropCVs,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 15 * 1024 * 1024, // 15MB
    multiple: true
  });

  const jdDropzone = useDropzone({
    onDrop: onDropJD,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 15 * 1024 * 1024, // 15MB
    multiple: false
  });

  const removeFile = (index: number, type: 'cv' | 'jd') => {
    if (type === 'cv') {
      setCvFiles(prev => prev.filter((_, i) => i !== index));
    } else {
      setJdFile(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'uploading':
        return <Clock className="w-4 h-4 text-chart-3" />;
      case 'processed':
        return <CheckCircle className="w-4 h-4 text-chart-2" />;
      case 'failed':
        return <X className="w-4 h-4 text-destructive" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'uploading':
        return 'Processing...';
      case 'processed':
        return 'Processed';
      case 'failed':
        return 'Failed';
      default:
        return '';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* CV Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Upload CVs</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...cvDropzone.getRootProps()}
            className={`upload-zone border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              cvDropzone.isDragActive 
                ? 'border-primary/50 bg-primary/5' 
                : 'border-border hover:border-primary/50'
            }`}
            data-testid="dropzone-cvs"
          >
            <input {...cvDropzone.getInputProps()} />
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <Upload className="text-2xl text-muted-foreground" />
            </div>
            <h4 className="text-lg font-medium text-foreground mb-2">
              Drop CVs here or click to browse
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Support: PDF, DOC, DOCX, TXT (Max 15MB per file)
            </p>
            <Button type="button" data-testid="button-select-cvs">
              Select Files
            </Button>
          </div>

          {/* Uploaded CV Files List */}
          {cvFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {cvFiles.map((file, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-3 bg-muted rounded-md"
                  data-testid={`cv-file-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(file.status)}
                      <span className="text-xs">{getStatusText(file.status)}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index, 'cv')}
                      data-testid={`button-remove-cv-${index}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* JD Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Job Description</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...jdDropzone.getRootProps()}
            className={`upload-zone border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              jdDropzone.isDragActive 
                ? 'border-primary/50 bg-primary/5' 
                : 'border-border hover:border-primary/50'
            }`}
            data-testid="dropzone-jd"
          >
            <input {...jdDropzone.getInputProps()} />
            <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
              <FileText className="text-2xl text-muted-foreground" />
            </div>
            <h4 className="text-lg font-medium text-foreground mb-2">
              Drop JD here or click to browse
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Support: PDF, DOC, DOCX, TXT (Max 15MB per file)
            </p>
            <Button type="button" data-testid="button-select-jd">
              Select File
            </Button>
          </div>

          {/* Current JD */}
          {jdFile && (
            <div className="mt-4">
              <div 
                className="flex items-center justify-between p-3 bg-muted rounded-md"
                data-testid="jd-file"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="w-4 h-4 text-chart-1" />
                  <div>
                    <span className="text-sm font-medium block">{jdFile.name}</span>
                    <span className="text-xs text-muted-foreground">
                      Active JD • {formatFileSize(jdFile.size)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(jdFile.status)}
                    <span className="text-xs">{getStatusText(jdFile.status)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(0, 'jd')}
                    data-testid="button-remove-jd"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

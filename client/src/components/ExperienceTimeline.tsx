import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';

interface ExperienceTimelineProps {
  candidateId: string;
}

export default function ExperienceTimeline({ candidateId }: ExperienceTimelineProps) {
  const { data: candidate } = useQuery({
    queryKey: ['/api/candidates', candidateId],
  });

  if (!candidate) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Experience Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-muted rounded-full mt-2"></div>
                <div className="flex-1">
                  <div className="h-4 bg-muted rounded w-3/4 mb-1"></div>
                  <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const experience = (candidate.experience as any[]) || [];
  
  // Sort experience by start date (most recent first)
  const sortedExperience = [...experience]
    .filter(exp => exp.title && exp.startDate)
    .sort((a, b) => {
      const dateA = new Date(a.startDate || '').getTime() || 0;
      const dateB = new Date(b.startDate || '').getTime() || 0;
      return dateB - dateA; // Most recent first
    })
    .slice(0, 4); // Show only top 4 experiences

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    if (dateStr.toLowerCase() === 'present' || dateStr.toLowerCase() === 'current') {
      return 'Present';
    }
    try {
      const date = new Date(dateStr);
      return date.getFullYear().toString();
    } catch {
      return dateStr;
    }
  };

  const getTimelineDotColor = (index: number) => {
    const colors = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4'];
    return colors[index % colors.length];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Experience Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4" data-testid="experience-timeline">
          {sortedExperience.length > 0 ? (
            sortedExperience.map((exp, index) => (
              <div key={index} className="flex items-start space-x-3" data-testid={`experience-item-${index}`}>
                <div className={`w-2 h-2 ${getTimelineDotColor(index)} rounded-full mt-2 flex-shrink-0`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {exp.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {exp.company || 'Unknown Company'} • {formatDate(exp.startDate)} - {formatDate(exp.endDate || 'Present')}
                  </p>
                  {exp.description && exp.description.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {Array.isArray(exp.description) 
                        ? exp.description[0] 
                        : exp.description}
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground">
                No experience data available for this candidate.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

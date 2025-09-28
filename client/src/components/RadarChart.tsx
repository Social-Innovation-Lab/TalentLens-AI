import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';

interface RadarChartProps {
  candidateId: string;
}

export default function RadarChart({ candidateId }: RadarChartProps) {
  const { data: candidate } = useQuery({
    queryKey: ['/api/candidates', candidateId],
  });

  if (!candidate) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Candidate Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="w-full h-64 bg-muted rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock radar chart data - in production, this would be calculated from actual scores
  const radarData = {
    skills: 90,
    experience: 85,
    leadership: 70,
    culture: 75,
    communication: 80,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Candidate Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div className="w-full h-64 bg-muted/30 rounded-lg flex items-center justify-center relative">
            {/* SVG Radar Chart */}
            <svg width="200" height="200" viewBox="0 0 200 200" className="absolute">
              {/* Pentagon Grid - outer */}
              <polygon
                points="100,20 162,55 145,130 55,130 38,55"
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="1"
              />
              {/* Pentagon Grid - middle */}
              <polygon
                points="100,40 144,65 133,115 67,115 56,65"
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="1"
              />
              {/* Pentagon Grid - inner */}
              <polygon
                points="100,60 126,75 121,100 79,100 74,75"
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="1"
              />

              {/* Axis Lines */}
              <line x1="100" y1="100" x2="100" y2="20" stroke="hsl(var(--border))" strokeWidth="1" />
              <line x1="100" y1="100" x2="162" y2="55" stroke="hsl(var(--border))" strokeWidth="1" />
              <line x1="100" y1="100" x2="145" y2="130" stroke="hsl(var(--border))" strokeWidth="1" />
              <line x1="100" y1="100" x2="55" y2="130" stroke="hsl(var(--border))" strokeWidth="1" />
              <line x1="100" y1="100" x2="38" y2="55" stroke="hsl(var(--border))" strokeWidth="1" />

              {/* Data Polygon */}
              <polygon
                points={`
                  100,${20 + (80 - radarData.skills) * 0.8}
                  ${100 + (radarData.experience - 50) * 1.24},${55 + (radarData.experience - 50) * 0.2}
                  ${100 + (radarData.leadership - 50) * 0.9},${130 - (radarData.leadership - 50) * 0.4}
                  ${100 - (radarData.culture - 50) * 0.9},${130 - (radarData.culture - 50) * 0.4}
                  ${100 - (radarData.communication - 50) * 1.24},${55 + (radarData.communication - 50) * 0.2}
                `}
                fill="hsl(var(--chart-1))"
                fillOpacity="0.3"
                stroke="hsl(var(--chart-1))"
                strokeWidth="2"
              />

              {/* Data Points */}
              <circle cx="100" cy={20 + (80 - radarData.skills) * 0.8} r="3" fill="hsl(var(--chart-1))" />
              <circle cx={100 + (radarData.experience - 50) * 1.24} cy={55 + (radarData.experience - 50) * 0.2} r="3" fill="hsl(var(--chart-1))" />
              <circle cx={100 + (radarData.leadership - 50) * 0.9} cy={130 - (radarData.leadership - 50) * 0.4} r="3" fill="hsl(var(--chart-1))" />
              <circle cx={100 - (radarData.culture - 50) * 0.9} cy={130 - (radarData.culture - 50) * 0.4} r="3" fill="hsl(var(--chart-1))" />
              <circle cx={100 - (radarData.communication - 50) * 1.24} cy={55 + (radarData.communication - 50) * 0.2} r="3" fill="hsl(var(--chart-1))" />
            </svg>

            {/* Labels */}
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-xs font-medium text-foreground">
              Skills
            </div>
            <div className="absolute top-12 right-8 text-xs font-medium text-foreground">
              Experience
            </div>
            <div className="absolute bottom-8 right-12 text-xs font-medium text-foreground">
              Leadership
            </div>
            <div className="absolute bottom-8 left-12 text-xs font-medium text-foreground">
              Culture
            </div>
            <div className="absolute top-12 left-8 text-xs font-medium text-foreground">
              Communication
            </div>
          </div>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm font-medium text-foreground" data-testid="radar-candidate-name">
            {candidate.name}
          </p>
          <p className="text-xs text-muted-foreground">
            Overall Score: {Math.round((radarData.skills + radarData.experience + radarData.leadership + radarData.culture + radarData.communication) / 5)}/100
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

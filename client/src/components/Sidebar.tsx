import { 
  BarChart3, 
  Briefcase, 
  Download, 
  Home, 
  Search, 
  Upload, 
  Users, 
  User,
  Plus,
  LogOut
} from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Search className="text-primary-foreground text-sm" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">TalentLens</h1>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        <Link 
          href="/" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-dashboard"
        >
          <Home className="text-sm" />
          <span className="font-medium">Dashboard</span>
        </Link>
        <Link 
          href="/upload-files" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/upload-files' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-upload"
        >
          <Upload className="text-sm" />
          <span>Upload Files</span>
        </Link>
        <Link 
          href="/candidates" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/candidates' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-candidates"
        >
          <Users className="text-sm" />
          <span>Candidates</span>
        </Link>
        <Link 
          href="/job-descriptions" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/job-descriptions' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-job-descriptions"
        >
          <Briefcase className="text-sm" />
          <span>Job Descriptions</span>
        </Link>
        <Link 
          href="/analytics" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/analytics' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-analytics"
        >
          <BarChart3 className="text-sm" />
          <span>Analytics</span>
        </Link>
        <Link 
          href="/exports" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/exports' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-exports"
        >
          <Download className="text-sm" />
          <span>Exports</span>
        </Link>
        <Link 
          href="/new-analysis" 
          className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
            location === '/new-analysis' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="link-new-analysis"
        >
          <Plus className="text-sm" />
          <span>New Analysis</span>
        </Link>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
              <User className="text-muted-foreground text-sm" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground" data-testid="text-username">
                {user?.username || 'Guest'}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {user?.role || 'Not logged in'}
              </p>
            </div>
          </div>
          {user && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="h-8 w-8 p-0"
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

import { 
  BarChart3, 
  Briefcase, 
  Download, 
  Home, 
  Search, 
  Upload, 
  Users, 
  User 
} from 'lucide-react';

export default function Sidebar() {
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
        <a 
          href="#" 
          className="flex items-center space-x-3 px-3 py-2 bg-primary text-primary-foreground rounded-md"
          data-testid="link-dashboard"
        >
          <Home className="text-sm" />
          <span className="font-medium">Dashboard</span>
        </a>
        <a 
          href="#" 
          className="flex items-center space-x-3 px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
          data-testid="link-upload"
        >
          <Upload className="text-sm" />
          <span>Upload Files</span>
        </a>
        <a 
          href="#" 
          className="flex items-center space-x-3 px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
          data-testid="link-candidates"
        >
          <Users className="text-sm" />
          <span>Candidates</span>
        </a>
        <a 
          href="#" 
          className="flex items-center space-x-3 px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
          data-testid="link-job-descriptions"
        >
          <Briefcase className="text-sm" />
          <span>Job Descriptions</span>
        </a>
        <a 
          href="#" 
          className="flex items-center space-x-3 px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
          data-testid="link-analytics"
        >
          <BarChart3 className="text-sm" />
          <span>Analytics</span>
        </a>
        <a 
          href="#" 
          className="flex items-center space-x-3 px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
          data-testid="link-exports"
        >
          <Download className="text-sm" />
          <span>Exports</span>
        </a>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 px-3 py-2">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <User className="text-muted-foreground text-sm" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground" data-testid="text-username">Sarah Chen</p>
            <p className="text-xs text-muted-foreground">HR Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
}

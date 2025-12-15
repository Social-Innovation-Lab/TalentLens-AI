import { 
  BarChart3, 
  Briefcase, 
  Download, 
  Home, 
  Upload, 
  Users, 
  User,
  Plus,
  LogOut,
  Sparkles
} from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/', icon: Home, label: 'Dashboard' },
  { href: '/upload-files', icon: Upload, label: 'Upload Files' },
  { href: '/candidates', icon: Users, label: 'Candidates' },
  { href: '/job-descriptions', icon: Briefcase, label: 'Job Descriptions' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/exports', icon: Download, label: 'Exports' },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="w-72 bg-card/50 glass border-r border-border/50 flex flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-glow">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">TalentLens</h1>
            <p className="text-xs text-muted-foreground">AI Talent Platform</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-1 stagger-children">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25' 
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
              data-testid={`link-${item.label.toLowerCase().replace(' ', '-')}`}
            >
              <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? '' : 'group-hover:text-primary'}`} />
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </Link>
          );
        })}
        
        <div className="pt-4">
          <Link 
            href="/new-analysis" 
            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              location === '/new-analysis' 
                ? 'gradient-primary text-white shadow-lg shadow-primary/25' 
                : 'border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 hover:border-primary'
            }`}
            data-testid="link-new-analysis"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold">New Analysis</span>
          </Link>
        </div>
      </nav>
      
      <div className="p-4 m-4 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center">
              <User className="text-white w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate" data-testid="text-email">
                {user?.email || 'Guest'}
              </p>
              <p className="text-xs text-muted-foreground capitalize flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 status-pulse" />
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
              className="h-9 w-9 p-0 rounded-lg hover:bg-destructive/10 hover:text-destructive"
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
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import UploadFiles from "@/pages/upload-files";
import Candidates from "@/pages/candidates";
import JobDescriptions from "@/pages/job-descriptions";
import Analytics from "@/pages/analytics";
import Exports from "@/pages/exports";
import NewAnalysis from "@/pages/new-analysis";
// Authentication integration - blueprint:javascript_auth_all_persistance
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import AuthPage from "@/pages/auth-page";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/upload-files" component={UploadFiles} />
      <ProtectedRoute path="/candidates" component={Candidates} />
      <ProtectedRoute path="/job-descriptions" component={JobDescriptions} />
      <ProtectedRoute path="/analytics" component={Analytics} />
      <ProtectedRoute path="/exports" component={Exports} />
      <ProtectedRoute path="/new-analysis" component={NewAnalysis} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

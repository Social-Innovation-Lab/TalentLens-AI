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

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/upload-files" component={UploadFiles} />
      <Route path="/candidates" component={Candidates} />
      <Route path="/job-descriptions" component={JobDescriptions} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/exports" component={Exports} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

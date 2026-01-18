import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import NewTask from "./pages/NewTask";
import TaskDetail from "./pages/TaskDetail";
import Settings from "./pages/Settings";
import Repositories from "./pages/Repositories";

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => (
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      )} />
      
      <Route path="/tasks" component={() => (
        <DashboardLayout>
          <Tasks />
        </DashboardLayout>
      )} />
      
      <Route path="/tasks/new" component={() => (
        <DashboardLayout>
          <NewTask />
        </DashboardLayout>
      )} />
      
      <Route path="/tasks/:id" component={() => (
        <DashboardLayout>
          <TaskDetail />
        </DashboardLayout>
      )} />
      
      <Route path="/repositories" component={() => (
        <DashboardLayout>
          <Repositories />
        </DashboardLayout>
      )} />
      
      <Route path="/settings" component={() => (
        <DashboardLayout>
          <Settings />
        </DashboardLayout>
      )} />
      
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";
import ActionsPage from "./pages/ActionsPage";
import CalendarPage from "./pages/CalendarPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ActivityPage from "./pages/ActivityPage";
import FebrabanTechPage from "./pages/FebrabanTechPage";
import KanbanPage from "./pages/KanbanPage";
import LeadsPage from "./pages/LeadsPage";
import PresentationMode from "./pages/PresentationMode";
import ReadOnlyView from "./pages/ReadOnlyView";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/acoes" component={ActionsPage} />
      <Route path="/calendario" component={CalendarPage} />
      <Route path="/analytics" component={AnalyticsPage} />
      <Route path="/atividade" component={ActivityPage} />
      <Route path="/febrabantech" component={FebrabanTechPage} />
      <Route path="/kanban" component={KanbanPage} />
      <Route path="/leads" component={LeadsPage} />
      <Route path="/apresentacao" component={PresentationMode} />
      <Route path="/view" component={ReadOnlyView} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AppSidebar } from "@/components/AppSidebar";
import { ProfileProvider } from "@/contexts/ProfileContext";
import { LocationProvider } from "@/contexts/LocationContext";
import { OnboardingModal } from "@/components/OnboardingModal";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Planner from "@/pages/Planner";
import Documents from "@/pages/Documents";
import Profile from "@/pages/Profile";
import Explore from "@/pages/Explore";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/planner" component={Planner} />
      <Route path="/documents" component={Documents} />
      <Route path="/profile" component={Profile} />
      <Route path="/explore" component={Explore} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ProfileProvider>
          <LocationProvider>
            <TooltipProvider>
              <SidebarProvider style={style as React.CSSProperties}>
                <div className="flex h-screen w-full">
                  <AppSidebar />
                  <div className="flex flex-col flex-1 min-w-0">
                    <header className="flex items-center justify-between gap-4 p-3 border-b bg-background sticky top-0 z-50">
                      <SidebarTrigger data-testid="button-sidebar-toggle" />
                      <ThemeToggle />
                    </header>
                    <main className="flex-1 overflow-hidden flex flex-col">
                      <Router />
                    </main>
                  </div>
                </div>
              </SidebarProvider>
              <OnboardingModal />
              <Toaster />
            </TooltipProvider>
          </LocationProvider>
        </ProfileProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

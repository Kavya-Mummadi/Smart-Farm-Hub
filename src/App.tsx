import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { FarmChatProvider } from "@/hooks/useFarmAssistant";
import FarmAssistantChat from "@/components/FarmAssistantChat";
import NetworkStatusBanner from "@/components/NetworkStatusBanner";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import DetectDisease from "./pages/DetectDisease";
import Weather from "./pages/Weather";
import CropHistory from "./pages/CropHistory";
import CachedRemedies from "./pages/CachedRemedies";
import CropRemedies from "./pages/CropRemedies";
import SoilHealth from "./pages/SoilHealth";
import Forum from "./pages/Forum";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <FarmChatProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/detect-disease" element={<DetectDisease />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/history" element={<CropHistory />} />
              <Route path="/saved-remedies" element={<CachedRemedies />} />
              <Route path="/crop-remedies" element={<CropRemedies />} />
              <Route path="/soil-health" element={<SoilHealth />} />
              <Route path="/forum" element={<Forum />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <FarmAssistantChat />
            <NetworkStatusBanner />
          </BrowserRouter>
        </TooltipProvider>
      </FarmChatProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

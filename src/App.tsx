import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "@/contexts/AuthContext";
import { PageTransitions } from "@/components/PageTransitions";
import { AudioProvider } from "@/contexts/AudioContext";
import { PersistentPlayer } from "@/components/PersistentPlayer";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <MotionConfig reducedMotion="user">
            <AudioProvider>
              <div className="pb-32 md:pb-24"><PageTransitions /></div>
              <PersistentPlayer />
            </AudioProvider>
          </MotionConfig>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

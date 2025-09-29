import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/hooks/useAuth";
import MarketingHome from "./pages/MarketingHome";
import MarketingFeatures from "./pages/MarketingFeatures";
import MarketingPricing from "./pages/MarketingPricing";
import MarketingAbout from "./pages/MarketingAbout";
import MarketingContact from "./pages/MarketingContact";
import NotFound from "./pages/NotFound";
import { Routes, Route } from "react-router-dom";
import "./index.css";

// Check if we're in marketing mode by checking the port
const isMarketingMode = window.location.port === '3000';
console.log('Port:', window.location.port, 'isMarketingMode:', isMarketingMode);

const queryClient = new QueryClient();

const MarketingApp = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MarketingHome />} />
        <Route path="/features" element={<MarketingFeatures />} />
        <Route path="/pricing" element={<MarketingPricing />} />
        <Route path="/about" element={<MarketingAbout />} />
        <Route path="/contact" element={<MarketingContact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </TooltipProvider>
);

const App = () => {
  // Import the main app dynamically to avoid loading it in marketing mode
  const MainApp = React.lazy(() => import('./App'));
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <React.Suspense fallback={<div>Loading...</div>}>
            <MainApp />
          </React.Suspense>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

const RootApp = isMarketingMode ? MarketingApp : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootApp />
  </React.StrictMode>
);

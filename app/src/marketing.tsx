import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import MarketingHome from "./pages/MarketingHome";
import MarketingFeatures from "./pages/MarketingFeatures";
import MarketingPricing from "./pages/MarketingPricing";
import MarketingAbout from "./pages/MarketingAbout";
import MarketingContact from "./pages/MarketingContact";
import NotFound from "./pages/NotFound";
import { Routes, Route } from "react-router-dom";
import "./index.css";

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

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MarketingApp />
  </React.StrictMode>
);

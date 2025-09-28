import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import RiskAssessments from "./pages/RiskAssessments";
import EvidenceManagement from "./pages/EvidenceManagement";
import Reports from "./pages/Reports";
import Tasks from "./pages/Tasks";
import AuditLogs from "./pages/AuditLogs";
import Settings from "./pages/Settings";
import UserAuth from "./pages/UserAuth";
import UserManagement from "./pages/UserManagement";
import NotFound from "./pages/NotFound";
import MarketingHome from "./pages/MarketingHome";
import MarketingFeatures from "./pages/MarketingFeatures";
import MarketingPricing from "./pages/MarketingPricing";
import MarketingAbout from "./pages/MarketingAbout";
import MarketingContact from "./pages/MarketingContact";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Marketing Routes */}
            <Route path="/marketing" element={<MarketingHome />} />
            <Route path="/marketing/features" element={<MarketingFeatures />} />
            <Route path="/marketing/pricing" element={<MarketingPricing />} />
            <Route path="/marketing/about" element={<MarketingAbout />} />
            <Route path="/marketing/contact" element={<MarketingContact />} />
            
            {/* App Routes */}
            <Route path="/auth" element={<UserAuth />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Index />
              </ProtectedRoute>
            } />
            <Route path="/risk-assessments" element={
              <ProtectedRoute>
                <RiskAssessments />
              </ProtectedRoute>
            } />
            <Route path="/evidence-management" element={
              <ProtectedRoute>
                <EvidenceManagement />
              </ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/tasks" element={
              <ProtectedRoute>
                <Tasks />
              </ProtectedRoute>
            } />
            <Route path="/audit-logs" element={
              <ProtectedRoute>
                <AuditLogs />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute requiredRole="admin">
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/user-management" element={
              <ProtectedRoute requiredRole="admin">
                <UserManagement />
              </ProtectedRoute>
            } />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useTranslation } from "react-i18next";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SelectRole from "./pages/SelectRole";
import CreatorOnboarding from "./pages/CreatorOnboarding";
import BrandOnboarding from "./pages/BrandOnboarding";
import Dashboard from "./pages/Dashboard";
import CreateCampaign from "./pages/CreateCampaign";
import CreatorDiscovery from "./pages/CreatorDiscovery";
import PublicCreators from "./pages/PublicCreators";
import FindCreators from "./pages/FindCreators";
import CreatorProfile from "./pages/CreatorProfile";
import AuthCallback from "./pages/AuthCallback";
import DashboardCampaigns from "./pages/DashboardCampaigns";
import CampaignDetail from "./pages/CampaignDetail";
import BrandPayments from "./pages/BrandPayments";
import CreatorEarnings from "./pages/CreatorEarnings";
import DashboardSettings from "./pages/DashboardSettings";
import MyWork from "./pages/MyWork";
import BrandDeliverableReview from "./pages/BrandDeliverableReview";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppContent = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    const handler = (lng: string) => { document.documentElement.lang = lng; };
    i18n.on('languageChanged', handler);
    return () => { i18n.off('languageChanged', handler); };
  }, [i18n]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/creators" element={<ProtectedRoute requireRole="brand"><FindCreators /></ProtectedRoute>} />
        <Route path="/creators/:id" element={<ProtectedRoute requireRole="brand"><CreatorProfile /></ProtectedRoute>} />
        <Route path="/campaigns" element={<ProtectedRoute requireRole="creator"><DashboardCampaigns /></ProtectedRoute>} />
        <Route path="/campaigns/:id" element={<ProtectedRoute requireRole="creator"><CampaignDetail /></ProtectedRoute>} />
        <Route path="/my-work" element={<ProtectedRoute requireRole="creator"><MyWork /></ProtectedRoute>} />
        <Route path="/public-creators" element={<PublicCreators />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/select-role" element={<SelectRole />} />
        <Route path="/onboarding/creator" element={<CreatorOnboarding />} />
        <Route path="/onboarding/brand" element={<BrandOnboarding />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/campaigns/new"
          element={
            <ProtectedRoute requireRole="brand">
              <CreateCampaign />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/campaigns"
          element={
            <ProtectedRoute>
              <DashboardCampaigns />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/campaigns/:id"
          element={
            <ProtectedRoute>
              <CampaignDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/campaigns/:id/review"
          element={
            <ProtectedRoute requireRole="brand">
              <BrandDeliverableReview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/discover"
          element={
            <ProtectedRoute requireRole="brand">
              <CreatorDiscovery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/payments"
          element={
            <ProtectedRoute requireRole="brand">
              <BrandPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/earnings"
          element={
            <ProtectedRoute requireRole="creator">
              <CreatorEarnings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/settings"
          element={
            <ProtectedRoute>
              <DashboardSettings />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <AppContent />
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;

import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { AppShell } from './layout/AppShell.jsx';
import { LiquidBackdrop } from './components/LiquidBackdrop.jsx';
import { LoadingSpinner } from './components/UI.jsx';

// Route-level code splitting: keeps the initial bundle fast and loads heavy
// pages (such as the 250-question bank & ATS optimizer) on demand.
const LandingPage = lazy(() => import('./pages/LandingPage.jsx').then((m) => ({ default: m.LandingPage })));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx').then((m) => ({ default: m.AuthPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx').then((m) => ({ default: m.ProfilePage })));
const ResumeUploadPage = lazy(() => import('./pages/ResumeUploadPage.jsx').then((m) => ({ default: m.ResumeUploadPage })));
const AtsOptimizerPage = lazy(() => import('./pages/AtsOptimizerPage.jsx').then((m) => ({ default: m.AtsOptimizerPage })));
const AtsScoreCheckerPage = lazy(() => import('./pages/AtsScoreCheckerPage.jsx').then((m) => ({ default: m.AtsScoreCheckerPage })));
const AnalysisPage = lazy(() => import('./pages/AnalysisPage.jsx').then((m) => ({ default: m.AnalysisPage })));
const RoadmapPage = lazy(() => import('./pages/RoadmapPage.jsx').then((m) => ({ default: m.RoadmapPage })));
const QuestionBankPage = lazy(() => import('./pages/QuestionBankPage.jsx').then((m) => ({ default: m.QuestionBankPage })));
const GamesPage = lazy(() => import('./pages/GamesPage.jsx').then((m) => ({ default: m.GamesPage })));
const InterviewTipsPage = lazy(() => import('./pages/InterviewTipsPage.jsx').then((m) => ({ default: m.InterviewTipsPage })));
const InterviewPage = lazy(() => import('./pages/InterviewPage.jsx').then((m) => ({ default: m.InterviewPage })));
const JobTrackerPage = lazy(() => import('./pages/JobTrackerPage.jsx').then((m) => ({ default: m.JobTrackerPage })));
const ProofAnalyticsPage = lazy(() => import('./pages/ProofAnalyticsPage.jsx').then((m) => ({ default: m.ProofAnalyticsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx').then((m) => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx').then((m) => ({ default: m.NotFoundPage })));
const PricingPage = lazy(() => import('./pages/PricingPage.jsx').then((m) => ({ default: m.PricingPage })));

const RouteFallback = () => (
  <div className="py-16">
    <LoadingSpinner label="Loading module..." size="md" />
  </div>
);

/**
 * Helper wrapper for public marketing/auth pages (top Navbar + Footer).
 */
const PublicLayout = ({ children }) => (
  <div className="relative min-h-screen flex flex-col liquid-backdrop text-[#080808] dark:text-white font-sans selection:bg-[#7958F5] selection:text-white overflow-x-hidden">
    <LiquidBackdrop variant="public" />
    <Navbar />
    <main className="relative z-10 flex-1 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto py-6">
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </main>
    <Footer />
  </div>
);

/**
 * Helper wrapper for authenticated workspace routes (WhatsApp-style split AppShell).
 */
const WorkspaceRoute = ({ children }) => (
  <ProtectedRoute>
    <AppShell>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </AppShell>
  </ProtectedRoute>
);

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout><LandingPage /></PublicLayout>} />
            <Route path="/auth" element={<PublicLayout><AuthPage /></PublicLayout>} />

            {/* Protected Workspace Routes (Split Pipeline Layout) */}
            <Route path="/dashboard" element={<WorkspaceRoute><DashboardPage /></WorkspaceRoute>} />
            <Route path="/profile" element={<WorkspaceRoute><ProfilePage /></WorkspaceRoute>} />
            <Route path="/resume" element={<WorkspaceRoute><ResumeUploadPage /></WorkspaceRoute>} />
            <Route path="/ats" element={<WorkspaceRoute><AtsOptimizerPage /></WorkspaceRoute>} />
            <Route path="/ats-checker" element={<WorkspaceRoute><AtsScoreCheckerPage /></WorkspaceRoute>} />
            <Route path="/analysis" element={<WorkspaceRoute><AnalysisPage /></WorkspaceRoute>} />
            <Route path="/roadmap" element={<WorkspaceRoute><RoadmapPage /></WorkspaceRoute>} />
            <Route path="/dsa" element={<WorkspaceRoute><QuestionBankPage /></WorkspaceRoute>} />
            <Route path="/games" element={<WorkspaceRoute><GamesPage /></WorkspaceRoute>} />
            <Route path="/tips" element={<WorkspaceRoute><InterviewTipsPage /></WorkspaceRoute>} />
            <Route path="/interviews" element={<WorkspaceRoute><InterviewPage /></WorkspaceRoute>} />
            <Route path="/tracker" element={<WorkspaceRoute><JobTrackerPage /></WorkspaceRoute>} />
            <Route path="/analytics" element={<WorkspaceRoute><ProofAnalyticsPage /></WorkspaceRoute>} />
            <Route path="/settings" element={<WorkspaceRoute><SettingsPage /></WorkspaceRoute>} />
            <Route path="/interview" element={<Navigate to="/interviews" replace />} />
            <Route path="/pricing" element={<WorkspaceRoute><PricingPage /></WorkspaceRoute>} />

            {/* 404 Catch-All */}
            <Route path="/404" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

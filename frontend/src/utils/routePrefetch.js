/**
 * routePrefetch.js
 *
 * Lightweight, deduplicated route-chunk prefetcher triggered on sidebar hover/focus.
 * Warm-loads the target page chunk before the user clicks so navigation feels instant.
 */

const prefetched = new Set();

const ROUTE_LOADERS = {
  '/dashboard': () => import('../pages/DashboardPage.jsx'),
  '/profile': () => import('../pages/ProfilePage.jsx'),
  '/resume': () => import('../pages/ResumeUploadPage.jsx'),
  '/ats': () => import('../pages/AtsOptimizerPage.jsx'),
  '/ats-score': () => import('../pages/AtsScoreCheckerPage.jsx'),
  '/analysis': () => import('../pages/AnalysisPage.jsx'),
  '/roadmap': () => import('../pages/RoadmapPage.jsx'),
  '/dsa': () => import('../pages/QuestionBankPage.jsx'),
  '/games': () => import('../pages/GamesPage.jsx'),
  '/tips': () => import('../pages/InterviewTipsPage.jsx'),
  '/interviews': () => import('../pages/InterviewPage.jsx'),
  '/tracker': () => import('../pages/JobTrackerPage.jsx'),
  '/analytics': () => import('../pages/ProofAnalyticsPage.jsx'),
  '/settings': () => import('../pages/SettingsPage.jsx'),
};

export const prefetchRoute = (path) => {
  if (!path || prefetched.has(path)) return;
  const loader = ROUTE_LOADERS[path];
  if (!loader) return;
  prefetched.add(path);
  // Fire-and-forget chunk preload; swallow offline errors cleanly.
  loader().catch(() => {
    prefetched.delete(path);
  });
};

export default prefetchRoute;

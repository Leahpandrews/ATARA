import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Layout from './components/Layout';
import Capture from './pages/Capture';
import Categories from './pages/Categories';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Onboarding from './pages/Onboarding';
import Calendar from './pages/Calendar';
import ThoughtDetail from './pages/ThoughtDetail';
import CategoryView from './pages/CategoryView';
import Track from './pages/Track';
import BrainView from './pages/BrainView';
import Settings from './pages/Settings';
import SettingsGeneral from './pages/SettingsGeneral';
import ComingSoon from './pages/ComingSoon';
import About from './pages/About';
import Help from './pages/Help';
import ProtectedRoute from '@/components/ProtectedRoute';
import RouteMeta from '@/components/RouteMeta';
import SettingsAI from './pages/SettingsAI';
import SettingsCapture from './pages/SettingsCapture';
import SettingsVoice from './pages/SettingsVoice';
import SettingsIntegrations from './pages/SettingsIntegrations';
import SettingsThemes from './pages/SettingsThemes';
import SettingsStorage from './pages/SettingsStorage';
import SettingsNotifications from './pages/SettingsNotifications';
import WeeklyReview from './pages/WeeklyReview';
import TodayFocusReview from './pages/TodayFocusReview';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
// Add page imports here

const AuthenticatedApp = () => {
  const { isAuthenticated, isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const path = window.location.pathname.toLowerCase();

  // Public pages render immediately, independent of auth-loading state, so crawlers
  // and Google's OAuth verification see the full content in the initial server HTML.
  if (path === '/privacy') return <Privacy />;
  if (path === '/terms') return <Terms />;
  if (path === '/about') return <About />;
  if (path === '/help') return <Help />;

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      const path = window.location.pathname.toLowerCase();
      if (path !== '/login' && path !== '/register' && path !== '/') {
        navigateToLogin();
        return null;
      }
    }
  }

  if (path === '/') {
    return isAuthenticated ? <Navigate to="/home" replace /> : <Navigate to="/register" replace />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/thought/:id" element={<ThoughtDetail />} />
      <Route element={<Layout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/capture" element={<Capture />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/search" element={<Search />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/category/:name" element={<CategoryView />} />
        <Route path="/trackers" element={<Navigate to="/track" replace />} />
        <Route path="/track" element={<Track />} />
        <Route path="/brain/:type" element={<BrainView />} />
        <Route path="/weekly-review" element={<WeeklyReview />} />
        <Route path="/today-focus" element={<TodayFocusReview />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/general" element={<SettingsGeneral />} />
        <Route path="/settings/notifications" element={<SettingsNotifications />} />
        <Route path="/settings/capture" element={<SettingsCapture />} />
        <Route path="/settings/voice" element={<SettingsVoice />} />
        <Route path="/settings/integrations" element={<SettingsIntegrations />} />
        <Route path="/settings/ai" element={<SettingsAI />} />
        <Route path="/settings/themes" element={<SettingsThemes />} />
        <Route path="/settings/storage" element={<SettingsStorage />} />
        <Route path="/settings/backup" element={<ComingSoon title="Backup & Restore" />} />
        <Route path="/settings/import" element={<ComingSoon title="Import" />} />
        <Route path="/settings/export" element={<ComingSoon title="Export" />} />
        {/* Add your page Route elements here */}
      </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <RouteMeta />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
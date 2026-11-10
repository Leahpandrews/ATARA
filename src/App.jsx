import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { lazy, Suspense } from 'react';
import Layout from './components/Layout';
import AnimatedOutlet from './components/AnimatedOutlet';
import ThemeScope from './components/ThemeScope';
import About from './pages/About';
import Help from './pages/Help';
import Support from './pages/Support';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import ProtectedRoute from '@/components/ProtectedRoute';
import BrandLoading from '@/components/BrandLoading';
import RouteMeta from '@/components/RouteMeta';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Home = lazy(() => import('./pages/Home'));
const Capture = lazy(() => import('./pages/Capture'));
const Categories = lazy(() => import('./pages/Categories'));
const Profile = lazy(() => import('./pages/Profile'));
const Search = lazy(() => import('./pages/Search'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Calendar = lazy(() => import('./pages/Calendar'));
const ThoughtDetail = lazy(() => import('./pages/ThoughtDetail'));
const CategoryView = lazy(() => import('./pages/CategoryView'));
const Track = lazy(() => import('./pages/Track'));
const BrainView = lazy(() => import('./pages/BrainView'));
const Settings = lazy(() => import('./pages/Settings'));
const SettingsGeneral = lazy(() => import('./pages/SettingsGeneral'));
const Export = lazy(() => import('./pages/Export'));
const DraftsReview = lazy(() => import('./pages/DraftsReview'));
const SettingsQuickCapture = lazy(() => import('./pages/SettingsQuickCapture'));
const AddAtaraEverywhere = lazy(() => import('./pages/AddAtaraEverywhere'));
const SettingsAI = lazy(() => import('./pages/SettingsAI'));
const SettingsCapture = lazy(() => import('./pages/SettingsCapture'));
const SettingsIntegrations = lazy(() => import('./pages/SettingsIntegrations'));
const SettingsThemes = lazy(() => import('./pages/SettingsThemes'));
const SettingsStorage = lazy(() => import('./pages/SettingsStorage'));
const SettingsNotifications = lazy(() => import('./pages/SettingsNotifications'));
const WeeklyReview = lazy(() => import('./pages/WeeklyReview'));
const TodayFocusReview = lazy(() => import('./pages/TodayFocusReview'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Usage = lazy(() => import('./pages/Usage'));
const ThankYou = lazy(() => import('./pages/ThankYou'));
const Landing = lazy(() => import('./pages/Landing'));
const ImportAI = lazy(() => import('./pages/ImportAI'));
const ConnectExtension = lazy(() => import('./pages/ConnectExtension'));

const AuthenticatedApp = () => {
  const { isAuthenticated, isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  // Public pages render immediately, independent of auth-loading state, so crawlers
  // and Google's OAuth verification see the full content in the initial server HTML.
  if (path === '/privacy') return <Privacy />;
  if (path === '/terms') return <Terms />;
  if (path === '/about') return <About />;
  if (path === '/help') return <Help />;

  if (isLoadingPublicSettings || isLoadingAuth) {
    return <BrandLoading />;
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      if (path !== '/login' && path !== '/register' && path !== '/') {
        navigateToLogin();
        return null;
      }
    }
  }

  if (path === '/' && isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return (
    <Suspense fallback={<BrandLoading />}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/ThankYou" element={<ThankYou />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
      <Route element={<AnimatedOutlet />}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/connect-extension" element={<ConnectExtension />} />
        <Route path="/thought/:id" element={<ThoughtDetail />} />
      </Route>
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
        <Route path="/settings/integrations" element={<SettingsIntegrations />} />
        <Route path="/settings/ai" element={<SettingsAI />} />
        <Route path="/settings/themes" element={<SettingsThemes />} />
        <Route path="/settings/storage" element={<SettingsStorage />} />
        <Route path="/settings/export" element={<Export />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/usage" element={<Usage />} />
        <Route path="/drafts" element={<DraftsReview />} />
        <Route path="/settings/quick-capture" element={<SettingsQuickCapture />} />
        <Route path="/add-atara-everywhere" element={<AddAtaraEverywhere />} />
        <Route path="/import-ai" element={<ImportAI />} />
        <Route path="/support" element={<Support />} />
        {/* Add your page Route elements here */}
      </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </Suspense>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <RouteMeta />
          <ThemeScope />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
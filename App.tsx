
import React from 'react';
import { HashRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import OnboardingScreen from './screens/OnboardingScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import DetailsScreen from './screens/DetailsScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import SummaryUploadScreen from './screens/SummaryUploadScreen';
import MessagesScreen from './screens/MessagesScreen';
import ChatDetailsScreen from './screens/ChatDetailsScreen';
import NotificationSettingsScreen from './screens/NotificationSettingsScreen';
import PaymentMethodsScreen from './screens/PaymentMethodsScreen';
import AddPaymentMethodScreen from './screens/AddPaymentMethodScreen';
import HelpSupportScreen from './screens/HelpSupportScreen';
import FAQScreen from './screens/FAQScreen';
import ContactUsScreen from './screens/ContactUsScreen';
import TermsPrivacyScreen from './screens/TermsPrivacyScreen';
import SettingsScreen from './screens/SettingsScreen';
import AccountSecurityScreen from './screens/AccountSecurityScreen';
import TwoFactorSetupScreen from './screens/TwoFactorSetupScreen';
import ChangePasswordScreen from './screens/ChangePasswordScreen';
import ManageSessionsScreen from './screens/ManageSessionsScreen';
import WishlistScreen from './screens/WishlistScreen';
import MyLibraryScreen from './screens/MyLibraryScreen';
import ReaderScreen from './screens/ReaderScreen';
import UserProfileScreen from './screens/UserProfileScreen';
import ProfileInfoScreen from './screens/ProfileInfoScreen';
import AboutScreen from './screens/AboutScreen';
import ExploreScreen from './screens/ExploreScreen';
import TrendingScreen from './screens/TrendingScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import BottomNav from './components/BottomNav';
import { AppProvider, useApp } from './context/AppContext';

// Loader Component
const Loader = () => {
  const { loading } = useApp();
  if (!loading) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-background-light/60 dark:bg-background-dark/60 backdrop-blur-sm animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="size-16 relative">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
        </div>
        <p className="text-slate-900 dark:text-white font-bold tracking-tight animate-pulse">অনুগ্রহ করে অপেক্ষা করুন...</p>
      </div>
    </div>
  );
};

// Toast Component
const ToastContainer = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed bottom-32 left-0 right-0 z-[100] flex flex-col items-center gap-2 pointer-events-none px-4">
      {toasts.map((toast) => (
        <div 
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl backdrop-blur-md transform transition-all animate-fade-in cursor-pointer min-w-[300px] max-w-sm ${
            toast.type === 'error' ? 'bg-red-500/90 text-white' : 
            toast.type === 'info' ? 'bg-slate-800/90 text-white' : 
            'bg-green-600/90 text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">
            {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
          </span>
          <p className="text-sm font-medium flex-1">{toast.message}</p>
        </div>
      ))}
    </div>
  );
};

const Layout = ({ children }: { children?: React.ReactNode }) => {
  const location = useLocation();
  const { loading } = useApp();

  // Specific check to hide bottom nav on detail, auth, and specific action screens
  const isDetailOrCheckoutOrAuthOrUpload = 
    location.pathname === '/' || 
    location.pathname === '/login' || 
    location.pathname === '/register' ||
    location.pathname.startsWith('/details') || 
    location.pathname.startsWith('/checkout') ||
    location.pathname === '/upload' ||
    location.pathname === '/messages' ||
    location.pathname.startsWith('/messages/') ||
    location.pathname === '/notifications' ||
    location.pathname === '/payment-methods' ||
    location.pathname === '/add-payment-method' ||
    location.pathname === '/help-support' ||
    location.pathname === '/faq' ||
    location.pathname === '/contact-us' ||
    location.pathname === '/terms-privacy' ||
    location.pathname === '/settings' ||
    location.pathname === '/account-security' ||
    location.pathname === '/two-factor-setup' ||
    location.pathname === '/change-password' ||
    location.pathname === '/manage-sessions' ||
    location.pathname === '/trending' ||
    location.pathname === '/profile-info' || 
    location.pathname.startsWith('/reader') ||
    location.pathname === '/admin' ||
    location.pathname === '/about';

  // We removed the global loading screen to prevent hangs
  return (
    // Changed h-full min-h-screen to h-full relative to fit parent
    <div className="relative flex h-full w-full flex-col max-w-lg mx-auto bg-background-light dark:bg-background-dark shadow-2xl overflow-hidden">
      <Loader />
      <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        {children}
      </div>
      <ToastContainer />
      {!isDetailOrCheckoutOrAuthOrUpload && (
        <BottomNav />
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<OnboardingScreen />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/register" element={<RegisterScreen />} />
          <Route path="/home" element={<HomeScreen />} />
          <Route path="/explore" element={<ExploreScreen />} />
          <Route path="/trending" element={<TrendingScreen />} />
          <Route path="/details/:id" element={<DetailsScreen />} />
          <Route path="/checkout/:id" element={<CheckoutScreen />} />
          <Route path="/upload" element={<SummaryUploadScreen />} />
          <Route path="/messages" element={<MessagesScreen />} />
          <Route path="/messages/:id" element={<ChatDetailsScreen />} />
          <Route path="/notifications" element={<NotificationSettingsScreen />} />
          <Route path="/payment-methods" element={<PaymentMethodsScreen />} />
          <Route path="/add-payment-method" element={<AddPaymentMethodScreen />} />
          <Route path="/help-support" element={<HelpSupportScreen />} />
          <Route path="/faq" element={<FAQScreen />} />
          <Route path="/contact-us" element={<ContactUsScreen />} />
          <Route path="/terms-privacy" element={<TermsPrivacyScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/account-security" element={<AccountSecurityScreen />} />
          <Route path="/two-factor-setup" element={<TwoFactorSetupScreen />} />
          <Route path="/change-password" element={<ChangePasswordScreen />} />
          <Route path="/manage-sessions" element={<ManageSessionsScreen />} />
          <Route path="/wishlist" element={<WishlistScreen />} />
          <Route path="/profile" element={<UserProfileScreen />} />
          <Route path="/profile-info" element={<ProfileInfoScreen />} />
          <Route path="/library" element={<MyLibraryScreen />} />
          <Route path="/reader/:id" element={<ReaderScreen />} />
          <Route path="/admin" element={<AdminDashboardScreen />} />
          <Route path="/about" element={<AboutScreen />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;


import React, { Suspense } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SystemProvider, useSystem } from './context/SystemContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { AIStylist } from './components/AIStylist';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Footer } from './components/Footer';
import { FullScreenLoader } from './components/Loader';
import { ScrollToTop } from './components/ScrollToTop';
import { AnimatePresence } from 'framer-motion';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: unknown) {
    console.error('ErrorBoundary caught an error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center px-4 text-center">
          <h1 className="text-2xl font-serif font-bold text-slate-900 mb-3">
            Something went wrong while loading this page.
          </h1>
          <p className="text-slate-500 mb-6 max-w-md">
            Please refresh the page. If the problem continues, try again in a few minutes or contact support.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const Home = React.lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Shop = React.lazy(() => import('./pages/Shop').then(m => ({ default: m.Shop })));
const ProductDetails = React.lazy(() => import('./pages/ProductDetails').then(m => ({ default: m.ProductDetails })));
const Checkout = React.lazy(() => import('./pages/Checkout').then(m => ({ default: m.Checkout })));
const EyeTest = React.lazy(() => import('./pages/EyeTest').then(m => ({ default: m.EyeTest })));
const Login = React.lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const Register = React.lazy(() => import('./pages/Register').then(m => ({ default: m.Register })));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword').then(m => ({ default: m.ForgotPassword })));
const Profile = React.lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const Orders = React.lazy(() => import('./pages/Orders').then(m => ({ default: m.Orders })));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const NotFound = React.lazy(() => import('./pages/NotFound').then(m => ({ default: m.NotFound })));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })));
const TermsConditions = React.lazy(() => import('./pages/TermsConditions').then(m => ({ default: m.TermsConditions })));
const ShippingPolicy = React.lazy(() => import('./pages/ShippingPolicy').then(m => ({ default: m.ShippingPolicy })));
const Contact = React.lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));

// Layout component extracts logic requiring useAuth context
const Layout: React.FC = () => {
  const { isAdmin, isLoading: authLoading } = useAuth();
  const { settings, loading: systemLoading } = useSystem();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  // Show the beautiful loader while Firebase/Auth is initializing
  if (authLoading || systemLoading) {
    return <FullScreenLoader />;
  }

  if (settings.maintenanceMode && !isAdmin && !location.pathname.startsWith('/login') && !location.pathname.startsWith('/admin')) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-center px-4 font-sans">
        <div className="w-24 h-24 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 animate-pulse">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
           </svg>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Under Maintenance</h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          We are currently upgrading our systems to serve you better. We'll be back online shortly.
        </p>
        <div className="mt-8">
            <a href="/#/login" className="text-sm text-brand-600 hover:underline">Admin Login</a>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-white dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      {!isAdminRoute && <Navbar />}
      <CartDrawer />
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <Suspense fallback={<FullScreenLoader />}>
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <ErrorBoundary>
                    <Home />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/shop"
                element={
                  <ErrorBoundary>
                    <Shop />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <ErrorBoundary>
                    <ProductDetails />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/checkout"
                element={
                  <ErrorBoundary>
                    <Checkout />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/eye-test"
                element={
                  <ErrorBoundary>
                    <EyeTest />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/login"
                element={
                  <ErrorBoundary>
                    <Login />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/register"
                element={
                  <ErrorBoundary>
                    <Register />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <ErrorBoundary>
                    <ForgotPassword />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/contact"
                element={
                  <ErrorBoundary>
                    <Contact />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/privacy-policy"
                element={
                  <ErrorBoundary>
                    <PrivacyPolicy />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/terms-conditions"
                element={
                  <ErrorBoundary>
                    <TermsConditions />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/shipping-policy"
                element={
                  <ErrorBoundary>
                    <ShippingPolicy />
                  </ErrorBoundary>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary>
                      <Profile />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <ErrorBoundary>
                      <Orders />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <ErrorBoundary>
                      <AdminDashboard />
                    </ErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="*"
                element={
                  <ErrorBoundary>
                    <NotFound />
                  </ErrorBoundary>
                }
              />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </main>
      <AIStylist />
      {!isAdminRoute && <Footer isAdmin={isAdmin} />}
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <AuthProvider>
        <CartProvider>
          <ThemeProvider>
            <SystemProvider>
              <Layout />
            </SystemProvider>
          </ThemeProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
};

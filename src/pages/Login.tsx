
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SEO } from '../components/SEO';

export const Login: React.FC = () => {
  const { login, loginWithGoogle, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [mode] = useState<'email'>('email');
  
  // Get redirect path or default to profile
  const from = (location.state as any)?.from?.pathname || '/profile';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(formData.email, formData.password);
      navigate(from, { replace: true });
    } catch (e) {
      // Error is handled in context and exposed via hook, but catch here prevents unhandled promise rejection
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (e) {
    }
  };

  // Phone OTP login removed

  return (
    <PageTransition className="min-h-[80vh] flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 transition-colors duration-300">
      <SEO 
        title="Login | ChronoStyle Account"
        description="Sign in to your ChronoStyle account to manage watch orders, warranties, and wishlist."
        url="/login"
      />
      <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700">
        <h2 className="text-3xl font-serif font-bold text-center mb-2 text-slate-900 dark:text-white">Welcome Back</h2>
        <p className="text-center text-slate-500 dark:text-slate-400 mb-8">Sign in to access your watch orders and wishlist.</p>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg flex items-center gap-2 text-sm animate-pulse">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center">Sign in with Email</p>
        </div>

        {mode === 'email' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input 
                type="email" 
                required
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:text-brand-800 dark:hover:text-brand-300 hover:underline transition-colors">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all dark:bg-slate-900 dark:text-white dark:placeholder-slate-500 pr-10"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" size="lg" loading={isLoading}>Sign In</Button>
          </form>
        )}

        {/* Phone OTP login removed due to reCAPTCHA billing requirements */}

        <div className="mt-4 flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          <span className="text-xs text-slate-400 uppercase tracking-wide">Or</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full mt-4 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
          size="md"
          loading={isLoading}
          onClick={handleGoogleLogin}
        >
          Continue with Google
        </Button>
        <p className="mt-6 text-center text-slate-600 dark:text-slate-400">
          New to ChronoStyle? <Link to="/register" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">Create Account</Link>
        </p>
        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
          Frontend Demo Admin: <span className="font-mono font-semibold text-slate-900 dark:text-white">admin@chronostyle.in</span> / <span className="font-mono font-semibold text-slate-900 dark:text-white">password123</span>
        </p>
      </div>
    </PageTransition>
  );
};

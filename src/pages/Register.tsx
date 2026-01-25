import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Check, X } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { api, endpoints } from '../services/api';
import { SEO } from '../components/SEO';

export const Register: React.FC = () => {
  const { register, loginWithGoogle, isLoading, error: authError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Calculate password strength
  useEffect(() => {
    const pwd = form.password;
    let score = 0;
    if (pwd.length > 6) score++;
    if (pwd.length > 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    setPasswordStrength(score);
  }, [form.password]);

  const validateForm = () => {
    if (form.password !== form.confirmPassword) {
      return "Passwords do not match.";
    }
    if (form.password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (passwordStrength < 3 && form.password.length > 0) {
       // Optional: Enforce stronger passwords
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const errorMsg = validateForm();
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }

    try {
      await register(form.email, form.password, form.name);
      try {
        await api.post(endpoints.email.welcome, {
          name: form.name,
          email: form.email,
        });
      } catch (err) {
        console.error('Welcome email failed', err);
      }
      navigate('/profile', { state: { fromSignup: true } });
    } catch (e) {
      // Handled by context
    }
  };

  const handleGoogleSignup = async () => {
    try {
      await loginWithGoogle();
      navigate('/profile', { replace: true });
    } catch (e) {
    }
  };

  const getStrengthColor = () => {
    if (passwordStrength <= 2) return 'bg-red-500';
    if (passwordStrength <= 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStrengthLabel = () => {
    if (form.password.length === 0) return '';
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 4) return 'Medium';
    return 'Strong';
  };

  return (
    <PageTransition className="min-h-[80vh] flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 transition-colors duration-300">
      <SEO 
        title="Register | Create OptiStyle Account"
        description="Join OptiStyle today. Create an account to track orders, save prescriptions and get exclusive offers."
        url="https://optistyle.com/register"
      />
      <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-700">
        <h2 className="text-3xl font-serif font-bold text-center mb-2 text-slate-900 dark:text-white">Join OptiStyle</h2>
        <p className="text-center text-slate-500 dark:text-slate-400 mb-8">Create an account to track orders and save prescriptions.</p>
        
        {(authError || validationError) && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg flex items-center gap-2 text-sm animate-pulse">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{validationError || authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input 
              required
              className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
              value={form.name}
              onChange={(e) => setForm({...form, name: e.target.value})}
              placeholder="Your Name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
            <input 
              type="email"
              required
              className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400"
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                required
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 pr-10"
                value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                placeholder="Min 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Password Strength Meter */}
            {form.password.length > 0 && (
              <div className="mt-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Strength</span>
                  <span className={`text-xs font-medium ${
                    passwordStrength <= 2 ? 'text-red-500' : 
                    passwordStrength <= 4 ? 'text-yellow-500' : 'text-green-500'
                  }`}>
                    {getStrengthLabel()}
                  </span>
                </div>
                <div className="h-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${getStrengthColor()}`} 
                    style={{ width: `${Math.min(100, (passwordStrength / 5) * 100)}%` }} 
                  />
                </div>
              </div>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                required
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 ${
                  form.confirmPassword && form.password !== form.confirmPassword 
                    ? 'border-red-300 focus:ring-red-500' 
                    : 'border-slate-200 dark:border-slate-700'
                }`}
                value={form.confirmPassword}
                onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                placeholder="Confirm your password"
              />
              {form.confirmPassword && (
                 <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {form.password === form.confirmPassword ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <X className="w-4 h-4 text-red-500" />
                    )}
                 </div>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" loading={isLoading}>Create Account</Button>
        </form>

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
          onClick={handleGoogleSignup}
        >
          Sign up with Google
        </Button>

        <p className="mt-6 text-center text-slate-600 dark:text-slate-400">
          Already have an account? <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">Sign In</Link>
        </p>
      </div>
    </PageTransition>
  );
};

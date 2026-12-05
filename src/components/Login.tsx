import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ShieldAlert, ArrowRight, Loader2, LogIn, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginWithGoogle, loginWithEmail, isConfigured } = useAuth();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    setError('');
    try {
      await loginWithEmail(email, password);
    } catch (err: any) {
      console.error(err);
      let errorMessage = err.message || 'Failed to sign in. Please check your credentials.';
      if (errorMessage.includes('network-request-failed')) {
        errorMessage = 'Network error or invalid Firebase configuration. Please verify your Nexus Authorization credentials in the environment variables.';
      } else if (errorMessage.includes('invalid-api-key')) {
        errorMessage = 'Invalid Firebase API Key. Please check your Nexus credentials.';
      }
      setError(errorMessage);
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error(err);
      let errorMessage = 'Failed to sign in with Google.';
      if (err?.message?.includes('network-request-failed')) {
        errorMessage = 'Network error or invalid Firebase configuration. Please verify your Nexus Authorization credentials.';
      } else if (err?.message?.includes('invalid-api-key')) {
        errorMessage = 'Invalid Firebase API Key. Please check your Nexus credentials.';
      }
      setError(errorMessage);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 md:p-10 rounded-3xl shadow-xl w-full max-w-md border border-primary/20"
      >
        <div className="flex justify-center mb-6 text-primary">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center font-bold text-2xl text-primary">
            D
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center mb-1 text-primary tracking-tight">D-vey Portal</h1>
        <p className="text-center text-dark/60 mb-8 text-sm">Secure access via Nexus Authorization</p>

        {!isConfigured ? (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold mb-1">Firebase Configuration Missing</p>
              <p>Please configure your Firebase credentials in the environment variables (see <code className="bg-amber-100 px-1 rounded">.env.example</code>) to enable Nexus Authorization.</p>
            </div>
          </div>
        ) : error ? (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-error text-xs rounded-xl font-medium">
            {error}
          </div>
        ) : null}
        
        <form onSubmit={handleEmailLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-primary mb-2">Nexus Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark/40" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isConfigured}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-primary/20 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-background text-dark font-medium text-sm disabled:opacity-50 disabled:bg-gray-50"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-primary mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark/40" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!isConfigured}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-primary/20 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-background text-dark font-medium text-sm disabled:opacity-50 disabled:bg-gray-50"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="w-full bg-primary hover:bg-primary/90 text-white font-bold uppercase tracking-wider text-sm py-4 rounded-2xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:active:scale-100"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-primary/10"></div>
          <span className="text-xs font-bold uppercase tracking-wider text-dark/40">OR</span>
          <div className="flex-1 h-px bg-primary/10"></div>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || !isConfigured}
          className="w-full bg-white hover:bg-gray-50 text-dark border border-dark/10 font-bold text-sm py-3.5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-sm disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.89 16.8 15.74 17.57V20.34H19.31C21.4 18.41 22.56 15.59 22.56 12.25Z" fill="#4285F4"/>
            <path d="M12 23C14.97 23 17.46 22.02 19.31 20.34L15.74 17.57C14.74 18.24 13.48 18.66 12 18.66C9.13999 18.66 6.71 16.73 5.84 14.14H2.15V17C4.01 20.69 7.71 23 12 23Z" fill="#34A853"/>
            <path d="M5.84 14.14C5.62 13.48 5.49 12.76 5.49 12C5.49 11.24 5.62 10.52 5.84 9.86V7H2.15C1.38 8.53 0.94 10.22 0.94 12C0.94 13.78 1.38 15.47 2.15 17L5.84 14.14Z" fill="#FBBC05"/>
            <path d="M12 5.34C13.62 5.34 15.07 5.89 16.21 6.98L19.39 3.8C17.45 2 14.97 0.94 12 0.94C7.71 0.94 4.01 3.31 2.15 7L5.84 9.86C6.71 7.27 9.13999 5.34 12 5.34Z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>
        
        <div className="mt-8 pt-6 border-t border-primary/10 text-center flex flex-col gap-4 items-center">
          <a 
            href="https://nexus-authorization.ai.studio"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary text-sm font-bold flex items-center gap-1 hover:underline"
          >
            Create a Nexus Account <ArrowRight className="w-4 h-4" />
          </a>

          <div className="bg-success/10 px-3 py-1 rounded-full flex items-center gap-2 text-success text-[10px] font-bold uppercase tracking-widest border border-success/20">
            <div className="w-1.5 h-1.5 rounded-full bg-success"></div>
            CHPRBN Secure
          </div>
        </div>
      </motion.div>
    </div>
  );
}

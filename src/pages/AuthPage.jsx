import React, { useState } from 'react';
import { supabase } from '../api/supabase';
import { Cpu, Mail, Lock, Loader2, ArrowRight, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AuthPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setMessage('Check your email for the confirmation link.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGithubSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: window.location.origin,
        }
      });
      if (error) throw error;
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] flex text-textPrimary overflow-hidden font-sans selection:bg-emerald-500/30 selection:text-white">
      {/* ── Left Side: Auth Form ── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 md:px-24 xl:px-32 relative z-10">
        <div className="max-w-md w-full mx-auto">
          {/* Mobile Logo (hidden on desktop) */}
          <div className="flex items-center gap-2.5 mb-12 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <span className="text-white font-black text-lg tracking-tighter leading-none">M</span>
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              Model<span className="text-emerald-400">Mapper</span>
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-textSecondary mb-8">
              {isSignUp 
                ? 'Join ModelMapper to explore the AI landscape.' 
                : 'Sign in to your account to continue exploring.'}
            </p>

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-textSecondary uppercase tracking-widest pl-1" htmlFor="email">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="w-5 h-5 text-textSecondary/50" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#111] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-textSecondary/50 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-medium"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-textSecondary uppercase tracking-widest pl-1" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-textSecondary/50" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#111] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-textSecondary/50 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-medium"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="text-red-400 text-sm font-medium bg-red-500/10 border border-red-500/20 p-4 rounded-xl"
                  >
                    {error}
                  </motion.div>
                )}
                {message && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="text-emerald-400 text-sm font-medium bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl"
                  >
                    {message}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold rounded-2xl py-4 flex items-center justify-center gap-2 transition-all shadow-[0_8px_24px_rgba(16,185,129,0.25)] hover:shadow-[0_12px_32px_rgba(16,185,129,0.4)] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                <span>{isSignUp ? 'Sign Up' : 'Sign In'}</span>
                {!loading && <ArrowRight className="w-5 h-5" />}
              </button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-[#000000] text-textSecondary uppercase font-bold tracking-widest text-xs">
                  Or continue with
                </span>
              </div>
            </div>

            <button
              onClick={handleGithubSignIn}
              type="button"
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium rounded-2xl py-4 flex items-center justify-center gap-3 transition-colors"
            >
              <Github className="w-5 h-5 text-white" />
              Continue with GitHub
            </button>

            <p className="mt-8 text-center text-textSecondary text-sm">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button 
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                  setMessage(null);
                }}
                className="text-emerald-400 hover:text-emerald-300 font-bold hover:underline transition-colors focus:outline-none"
              >
                {isSignUp ? 'Sign in' : 'Create one'}
              </button>
            </p>
          </motion.div>
        </div>
      </div>

      {/* ── Right Side: Graphic/Logo (Hidden on Mobile) ── */}
      <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden bg-[#0A0A0A] border-l border-white/5">
        {/* Animated Tech Background Layer */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/cubes.png')] opacity-10 filter invert"></div>
          {/* Glowing orbs */}
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 blur-[150px] rounded-full animate-pulse z-0"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-emerald-900/20 blur-[180px] rounded-full animate-pulse delay-1000 z-0"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
            className="w-24 h-24 mb-8 rounded-[28px] bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_0_80px_rgba(16,185,129,0.3)] border border-emerald-300/30"
          >
            <span className="text-white font-black text-5xl tracking-tighter leading-none">M</span>
          </motion.div>
          
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl font-black text-white tracking-tight mb-4 text-center"
          >
            Model<span className="text-emerald-400">Mapper.</span>
          </motion.h2>
          
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-textSecondary text-xl font-medium max-w-md text-center leading-relaxed"
          >
            Your intelligent companion for navigating the AI landscape. Discover, compare, and master modern AI models.
          </motion.p>
        </div>

        {/* Decorative Grid Lines overlay to simulate depth */}
        <div className="absolute inset-0 pointer-events-none z-0" 
             style={{ 
               backgroundImage: `radial-gradient(rgba(16, 185, 129, 0.15) 1px, transparent 1px)`, 
               backgroundSize: '40px 40px',
               opacity: 0.5,
               maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 80%)',
               WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 80%)'
             }}>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;

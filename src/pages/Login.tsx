import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginWithGoogle, auth, db } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Coffee, Mail, Lock, ArrowRight, Loader2, Chrome } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Google login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFCF8] p-6 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 border border-[#E5E1D8]"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-[#4A2C1D] rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-lg rotate-3 hover:rotate-0 transition-transform">
            <Coffee size={32} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-2">Welcome Back</h1>
          <p className="text-[#6B4F3B]">Sign in to continue your coffee journey.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-2xl flex items-center gap-3">
            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B4F3B]" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                placeholder="hello@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B4F3B]" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="relative my-10">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E1D8]"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold">
            <span className="px-4 bg-white text-[#6B4F3B]">Or continue with</span>
          </div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-4 bg-white border border-[#E5E1D8] text-[#2C1810] rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-[#F5F1E9] transition-all shadow-sm hover:shadow-md disabled:opacity-50"
        >
          <Chrome size={20} className="text-[#4285F4]" />
          Sign in with Google
        </button>

        <p className="mt-10 text-center text-sm text-[#6B4F3B]">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#4A2C1D] font-bold hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

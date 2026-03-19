import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { motion } from 'motion/react';
import { Mail, Lock, User, ArrowRight, Loader2, Coffee, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: formData.name });

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        name: formData.name,
        email: formData.email,
        role: 'client',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to create an account');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Create user document if it doesn't exist
      await setDoc(doc(db, 'users', user.uid), {
        name: user.displayName,
        email: user.email,
        role: 'client',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex items-center justify-center">
      <div className="max-w-6xl w-full px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left Side - Visual */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden lg:block space-y-12"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#4A2C1D] rounded-3xl flex items-center justify-center text-white">
              <Coffee size={32} />
            </div>
            <h1 className="text-4xl font-serif font-bold text-[#2C1810]">L'Artiste Café</h1>
          </div>

          <div className="space-y-8">
            <h2 className="text-5xl font-serif font-bold text-[#2C1810] leading-tight">
              Join Our <br /> <span className="italic text-[#D4A373]">Coffee Community</span>
            </h2>
            <p className="text-xl text-[#6B4F3B] leading-relaxed max-w-md">
              Create an account to track your orders, save your favorites, and enjoy exclusive member benefits.
            </p>
          </div>

          <div className="space-y-6">
            {[
              'Personalized order history',
              'Faster checkout experience',
              'Exclusive seasonal offers',
              'Real-time order tracking'
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4 text-[#4A2C1D]">
                <CheckCircle2 size={24} className="text-[#D4A373]" />
                <span className="font-bold">{feature}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Side - Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-10 md:p-16 rounded-[48px] border border-[#E5E1D8] shadow-2xl"
        >
          <div className="mb-12">
            <h2 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">Create Account</h2>
            <p className="text-[#6B4F3B]">Already have an account? <Link to="/login" className="text-[#4A2C1D] font-bold hover:underline">Sign In</Link></p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 bg-red-50 text-red-600 rounded-2xl mb-8 text-sm font-medium"
            >
              <AlertCircle size={18} />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-16 pr-6 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-16 pr-6 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-16 pr-6 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Confirm</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full pl-16 pr-6 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 group"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  Create Account <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <div className="relative py-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E5E1D8]"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold">
                <span className="bg-white px-4 text-[#E5E1D8]">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-5 bg-white border border-[#E5E1D8] text-[#2C1810] rounded-full font-bold hover:bg-[#F5F1E9] transition-all flex items-center justify-center gap-3 shadow-sm"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
              Sign up with Google
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

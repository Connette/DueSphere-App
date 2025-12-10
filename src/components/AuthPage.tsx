import { useState } from 'react';
import { motion } from 'motion/react';
import logo from 'figma:asset/b6683a5a59fc9984056f887a19dc922f1a72ae16.png';
import { User, Mail, Lock, ArrowLeft } from 'lucide-react';
import * as api from '../utils/api';

interface AuthPageProps {
  onLogin: (userData: { name: string; email: string }) => void;
  onBack: () => void;
}

export default function AuthPage({ onLogin, onBack }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isForgotPassword) {
        // Reset Password
        if (!email || !password || !confirmPassword) {
          alert('Please fill in all fields');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          alert('Passwords do not match');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          alert('Password must be at least 6 characters');
          setLoading(false);
          return;
        }

        // Reset password via API
        await api.resetPassword(email, password);
        alert('Password updated successfully! Please sign in with your new password.');
        setIsForgotPassword(false);
        setPassword('');
        setConfirmPassword('');
        setLoading(false);
        return;
      }
      
      if (isSignUp) {
        // Sign Up validation
        if (!name || !email || !password || !confirmPassword) {
          alert('Please fill in all fields');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          alert('Passwords do not match');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          alert('Password must be at least 6 characters');
          setLoading(false);
          return;
        }

        // Sign up via API
        await api.signUp(email, password, name);
        
        // After signup, automatically sign in
        const { user } = await api.signIn(email, password);
        onLogin(user);
      } else {
        // Sign In validation
        if (!email || !password) {
          alert('Please fill in all fields');
          setLoading(false);
          return;
        }

        // Sign in via API
        const { user } = await api.signIn(email, password);
        onLogin(user);
      }
    } catch (error) {
      console.error('Authentication error:', error);
      alert(error instanceof Error ? error.message : 'Authentication failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="max-w-md w-full backdrop-blur-lg bg-white/20 rounded-2xl shadow-2xl p-8 border border-white/30"
      >
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-white/90 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back</span>
        </button>

        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex justify-center mb-6"
        >
          <img src={logo} alt="DueSphere Logo" className="w-24 h-24 rounded-lg" />
        </motion.div>
        
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-white mb-2 text-center"
        >
          {isForgotPassword ? 'Reset Password' : isSignUp ? 'Create Account' : 'Welcome Back'}
        </motion.h1>
        
        <motion.p
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-white/90 mb-6 text-center text-sm"
        >
          {isForgotPassword ? 'Enter your email and new password' : isSignUp ? 'Sign up to start managing your assignments' : 'Sign in to continue to DueSphere'}
        </motion.p>
        
        <motion.form
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {isSignUp && !isForgotPassword && (
            <div>
              <label className="block text-white text-sm mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-indigo-300" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/90 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-white text-sm mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-indigo-300" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/90 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-white text-sm mb-2">{isForgotPassword ? 'New Password' : 'Password'}</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-indigo-300" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/90 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
              />
            </div>
          </div>

          {(isSignUp || isForgotPassword) && (
            <div>
              <label className="block text-white text-sm mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-indigo-300" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-white/90 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                />
              </div>
            </div>
          )}

          {!isSignUp && !isForgotPassword && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(true);
                  setPassword('');
                  setConfirmPassword('');
                }}
                className="text-white/90 hover:text-white text-sm transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-indigo-600 py-3 px-6 rounded-lg hover:bg-white/90 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Please wait...' : isForgotPassword ? 'Reset Password' : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>
        </motion.form>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-6 text-center space-y-2"
        >
          {!isForgotPassword && (
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setPassword('');
                setConfirmPassword('');
              }}
              className="text-white/90 hover:text-white text-sm transition-colors block w-full"
            >
              {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          )}
          {isForgotPassword && (
            <button
              onClick={() => {
                setIsForgotPassword(false);
                setPassword('');
                setConfirmPassword('');
              }}
              className="text-white/90 hover:text-white text-sm transition-colors block w-full"
            >
              Back to Sign In
            </button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
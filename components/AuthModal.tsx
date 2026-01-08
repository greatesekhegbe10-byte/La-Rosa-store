
import React, { useState } from 'react';
import { X, Mail, Lock, User, Chrome, ArrowRight, Sparkles } from 'lucide-react';
import { User as UserType } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserType) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  // HOOKS MUST BE AT THE TOP LEVEL
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth
    const user: UserType = {
      id: Math.random().toString(36).substr(2, 9),
      email: email || 'guest@example.com',
      name: name || 'Valued Guest',
      provider: 'email'
    };
    onAuthSuccess(user);
    onClose();
  };

  const handleGoogleLogin = () => {
    // Simulate Google auth
    const user: UserType = {
      id: 'google-id-123',
      email: 'google.user@gmail.com',
      name: 'Google Traveler',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
      provider: 'google'
    };
    onAuthSuccess(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-[#5C0A1B]/60 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-[#FDF5E6] w-full max-w-md rounded-[3.5rem] overflow-hidden shadow-2xl border border-[#D4AF37]/20 flex flex-col">
        <div className="p-12 space-y-8">
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-[#D4AF37]">
                <Sparkles size={16} />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Membership</span>
              </div>
              <h2 className="text-4xl serif font-bold text-[#5C0A1B]">
                {isLogin ? 'Welcome Back' : 'Join the Legacy'}
              </h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-[#5C0A1B]/5 rounded-full text-[#5C0A1B] transition-colors">
              <X size={24} />
            </button>
          </div>

          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-white border border-[#5C0A1B]/10 py-5 rounded-2xl flex items-center justify-center space-x-4 hover:shadow-lg transition-all active:scale-95 group"
          >
            <div className="w-6 h-6 flex items-center justify-center">
               <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><g transform="matrix(1, 0, 0, 1, 0, 0)"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.27.81-.57z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path></g></svg>
            </div>
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-700">Continue with Google</span>
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-[#5C0A1B]/10"></div>
            <span className="flex-shrink mx-4 text-[9px] uppercase tracking-[0.3em] font-black text-slate-400">or use email</span>
            <div className="flex-grow border-t border-[#5C0A1B]/10"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-[#5C0A1B]/60 ml-4">Full Name</label>
                <div className="relative">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 text-[#5C0A1B]/30" size={18} />
                  <input 
                    type="text" 
                    placeholder="E.g. Jane Doe"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-white border border-[#5C0A1B]/10 rounded-2xl py-5 pl-16 pr-6 focus:ring-2 focus:ring-[#D4AF37] transition-all outline-none serif italic text-lg"
                  />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#5C0A1B]/60 ml-4">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-[#5C0A1B]/30" size={18} />
                <input 
                  type="email" 
                  placeholder="jane@example.com"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white border border-[#5C0A1B]/10 rounded-2xl py-5 pl-16 pr-6 focus:ring-2 focus:ring-[#D4AF37] transition-all outline-none serif italic text-lg"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#5C0A1B]/60 ml-4">Password</label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-[#5C0A1B]/30" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white border border-[#5C0A1B]/10 rounded-2xl py-5 pl-16 pr-6 focus:ring-2 focus:ring-[#D4AF37] transition-all outline-none serif italic text-lg"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-[#5C0A1B] text-white py-6 rounded-2xl flex items-center justify-center space-x-4 shadow-xl hover:bg-[#4A0815] transition-all active:scale-95 group"
            >
              <span className="text-[11px] font-black uppercase tracking-[0.25em]">{isLogin ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="text-center pt-4">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-[10px] font-black uppercase tracking-widest text-[#5C0A1B]/60 hover:text-[#5C0A1B] transition-colors"
            >
              {isLogin ? "Don't have an account? Sign Up" : "Already a member? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;

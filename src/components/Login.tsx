import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Heart, ShieldCheck, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoginProps {
  onLogin: (name: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    const savedName = localStorage.getItem('global_user_name');
    if (savedName) {
      setName(savedName);
    } else {
      setIsNewUser(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    
    // For a "gift", we can allow any name/pin if it's the first time
    // or just check against localStorage for a simple private feel.
    localStorage.setItem('global_user_name', name);
    onLogin(name);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-200 rotate-12">
            <span className="text-white font-black text-4xl -rotate-12">G</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900 mb-2">Global Dashboard</h1>
          <p className="text-gray-500 font-medium">Your personal companion for a better life.</p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
             <Heart className="w-5 h-5 text-rose-100 fill-rose-50" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                {isNewUser ? 'What should we call you?' : 'Welcome back!'}
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-300"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                <Lock className="w-3 h-3" /> Passcode (Optional)
              </label>
              <input 
                type="password" 
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••" 
                maxLength={4}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center text-2xl font-black tracking-[1em] text-indigo-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-200"
              />
            </div>

            {error && (
              <p className="text-xs text-rose-500 font-bold text-center">{error}</p>
            )}

            <button 
              type="submit"
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
              Enter Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-50 flex items-center justify-center gap-6 text-gray-300">
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[8px] font-bold uppercase tracking-tighter">Private</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Lock className="w-5 h-5" />
              <span className="text-[8px] font-bold uppercase tracking-tighter">Secure</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center bg-emerald-50 py-3 rounded-2xl border border-emerald-100">
          <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
             <Sparkles className="w-3 h-3" /> A Special Gift for You
          </p>
        </div>
      </motion.div>
    </div>
  );
}

import { Sparkles } from 'lucide-react';

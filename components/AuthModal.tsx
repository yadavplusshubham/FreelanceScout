
import React, { useState, useEffect } from 'react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: { name: string; email: string }) => void;
  initialMode: 'login' | 'signup';
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess, initialMode }) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, initialMode, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API call
    onAuthSuccess({ 
      name: mode === 'signup' ? name : (email.split('@')[0] || 'User'), 
      email 
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div 
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 transition-all transform animate-in fade-in zoom-in duration-300">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-10 focus-visible:ring-2 focus-visible:ring-blue-600 outline-none rounded-xl"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="p-10">
          <div className="flex justify-center mb-8">
            <div className="w-12 h-12 bg-slate-950 dark:bg-white rounded-2xl flex items-center justify-center overflow-hidden">
              <div className="w-6 h-6 bg-white dark:bg-slate-950 rounded-full transform translate-x-2 translate-y-2"></div>
            </div>
          </div>
          
          <h2 id="auth-modal-title" className="text-3xl font-[800] text-center text-slate-950 dark:text-white mb-2 tracking-tight">
            {mode === 'login' ? 'Welcome back' : 'Get started'}
          </h2>
          <p className="text-center text-slate-500 dark:text-slate-400 text-sm font-medium mb-8">
            {mode === 'login' ? 'Sign in to access your saved leads' : 'Create an account to save your opportunities'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="name" className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 ml-1">Full Name</label>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="Jane Cooper"
                  className="w-full h-14 px-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-none text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 ml-1">Email Address</label>
              <input
                id="email"
                type="email"
                required
                placeholder="name@company.com"
                className="w-full h-14 px-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-none text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 ml-1">Password</label>
              <input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full h-14 px-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-none text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full h-14 bg-slate-950 dark:bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-blue-500 active:scale-[0.98] transition-all mt-4 shadow-xl shadow-slate-200 dark:shadow-none"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-800 text-center">
            <p className="text-sm text-slate-500 font-medium">
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
              <button 
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                className="text-blue-600 font-bold hover:underline"
              >
                {mode === 'login' ? 'Sign up for free' : 'Log in here'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;

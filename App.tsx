
import React, { useState, useEffect } from 'react';
import { findLeads } from './services/geminiService';
import { BusinessLead, SearchState, User } from './types';
import LeadCard from './components/LeadCard';
import AuthModal from './components/AuthModal';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [authModal, setAuthModal] = useState<{ isOpen: boolean; mode: 'login' | 'signup' }>({
    isOpen: false,
    mode: 'login',
  });

  const [search, setSearch] = useState<SearchState>({
    service: '',
    location: '',
    isLoading: false,
    error: null,
    results: [],
  });

  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | undefined>();

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync current user's leads to localStorage whenever it changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      // In a real app, you'd also save this to a global 'users' list
      const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const updatedUsers = users.map((u: User) => u.email === currentUser.email ? currentUser : u);
      if (!users.find((u: User) => u.email === currentUser.email)) {
        updatedUsers.push(currentUser);
      }
      localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
    } else {
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn("Geolocation disabled", err)
      );
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.service || !search.location) return;

    setSearch(prev => ({ ...prev, isLoading: true, error: null }));
    setAiAnalysis('');

    try {
      const { text, leads } = await findLeads(search.service, search.location, userCoords);
      setSearch(prev => ({ 
        ...prev, 
        isLoading: false, 
        results: leads 
      }));
      setAiAnalysis(text);
    } catch (err) {
      setSearch(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: 'Failed to find leads. Please refine your search.' 
      }));
    }
  };

  const toggleShortlist = (lead: BusinessLead) => {
    if (!currentUser) {
      setAuthModal({ isOpen: true, mode: 'signup' });
      return;
    }

    setCurrentUser(prev => {
      if (!prev) return null;
      const exists = prev.savedLeads.find(l => l.mapsUrl === lead.mapsUrl);
      const updatedLeads = exists 
        ? prev.savedLeads.filter(l => l.mapsUrl !== lead.mapsUrl)
        : [...prev.savedLeads, lead];
      
      return { ...prev, savedLeads: updatedLeads };
    });
  };

  const handleAuthSuccess = (userData: { name: string; email: string }) => {
    // Check if user already exists in local "database"
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const existingUser = registeredUsers.find((u: User) => u.email === userData.email);

    if (existingUser) {
      setCurrentUser(existingUser);
    } else {
      setCurrentUser({
        id: Math.random().toString(36).substr(2, 9),
        email: userData.email,
        name: userData.name,
        savedLeads: [],
      });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Navigation */}
      <nav className="glass-nav border-b border-slate-100 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-950 dark:bg-white rounded-2xl flex items-center justify-center overflow-hidden">
                <div className="w-5 h-5 bg-white dark:bg-slate-950 rounded-full transform translate-x-1.5 translate-y-1.5"></div>
              </div>
              <span className="text-xl font-extrabold text-slate-950 dark:text-white tracking-tightest">Scout</span>
            </div>
            <div className="flex items-center gap-6">
              {currentUser ? (
                <>
                  <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    {currentUser.savedLeads.length} saved leads
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-slate-950 dark:text-white hidden md:block">Hi, {currentUser.name.split(' ')[0]}</span>
                    <button 
                      onClick={handleLogout}
                      className="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setAuthModal({ isOpen: true, mode: 'login' })}
                    className="text-slate-600 dark:text-slate-400 text-sm font-bold hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Log In
                  </button>
                  <button 
                    onClick={() => setAuthModal({ isOpen: true, mode: 'signup' })}
                    className="bg-slate-950 dark:bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 dark:hover:bg-blue-500 transition-all shadow-xl shadow-slate-200 dark:shadow-none"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="hero-gradient min-h-screen">
        {/* Hero Section */}
        <section className="pt-20 pb-24 px-6 sm:px-8 max-w-7xl mx-auto">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-8">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              Gemini-Powered Intelligence
            </div>
            <h1 className="text-5xl sm:text-7xl font-[800] text-slate-950 dark:text-white leading-[1.1] tracking-tight mb-8">
              Your freelance pipeline, <br/>
              <span className="text-blue-600 italic">automated.</span>
            </h1>
            <p className="text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed mb-12">
              Find and save high-potential business clients. {currentUser ? 'Your leads are safely synced to your account.' : 'Create an account to start building your pipeline.'}
            </p>
          </div>

          {/* Search Bar Container */}
          <div className="max-w-5xl mx-auto">
            <form onSubmit={handleSearch} className="bg-white dark:bg-slate-900 p-3 rounded-[2rem] shadow-2xl shadow-slate-200/60 dark:shadow-2xl dark:shadow-black/50 border border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <label htmlFor="service-search" className="sr-only">Service (e.g. Design)</label>
                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  id="service-search"
                  type="text"
                  placeholder="Service (e.g. Design)"
                  className="w-full h-16 pl-14 pr-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border-none text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-800 transition-all outline-none text-lg"
                  value={search.service}
                  onChange={(e) => setSearch(prev => ({ ...prev, service: e.target.value }))}
                  required
                />
              </div>
              <div className="md:col-span-4 relative">
                <label htmlFor="location-search" className="sr-only">City, State</label>
                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                </div>
                <input
                  id="location-search"
                  type="text"
                  placeholder="City, State"
                  className="w-full h-16 pl-14 pr-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border-none text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-800 transition-all outline-none text-lg"
                  value={search.location}
                  onChange={(e) => setSearch(prev => ({ ...prev, location: e.target.value }))}
                  required
                />
              </div>
              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={search.isLoading}
                  className="w-full h-16 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-blue-600/20"
                >
                  {search.isLoading ? (
                    <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <span>Find Leads</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Content Section */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 py-12 pb-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left Side: Results */}
            <div className="lg:col-span-8">
              {search.results.length > 0 ? (
                <div className="space-y-10">
                  <div className="flex items-end justify-between border-b border-slate-100 dark:border-slate-800 pb-6">
                    <div>
                      <h2 className="text-3xl font-black text-slate-950 dark:text-white">Top Opportunities</h2>
                      <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Vetted leads for your specific expertise.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {search.results.map(lead => (
                      <LeadCard
                        key={lead.id}
                        lead={lead}
                        onShortlist={toggleShortlist}
                        isShortlisted={currentUser?.savedLeads.some(l => l.mapsUrl === lead.mapsUrl) || false}
                      />
                    ))}
                  </div>
                </div>
              ) : !search.isLoading && (
                <div className="text-center py-32 bg-slate-50/40 dark:bg-slate-900/10 rounded-[3rem] border border-slate-100/50 dark:border-slate-800/50">
                  <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-3xl shadow-premium dark:shadow-none mx-auto mb-8 flex items-center justify-center">
                    <svg className="w-10 h-10 text-slate-200 dark:text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-black text-slate-950 dark:text-white mb-4">Start your search</h3>
                  <p className="text-slate-400 dark:text-slate-500 max-w-xs mx-auto font-medium">
                    Our AI scans thousands of business data points to find your next major contract.
                  </p>
                </div>
              )}
            </div>

            {/* Right Side: Insights & Shortlist */}
            <div className="lg:col-span-4 space-y-10">
              {aiAnalysis && (
                <div className="bg-slate-950 dark:bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-blue-600 -mr-12 -mt-12 rounded-full opacity-20 blur-3xl"></div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-bold">Market Intelligence</h3>
                    </div>
                    <div className="text-slate-300 text-sm leading-relaxed prose prose-invert font-medium">
                      {aiAnalysis}
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-premium overflow-hidden sticky top-32">
                <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-950 dark:text-white">Shortlist</h3>
                  <div className="w-8 h-8 rounded-full bg-slate-950 dark:bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    {currentUser?.savedLeads.length || 0}
                  </div>
                </div>
                <div className="max-h-[500px] overflow-y-auto">
                  {currentUser && currentUser.savedLeads.length > 0 ? (
                    <div className="divide-y divide-slate-50 dark:divide-slate-800">
                      {currentUser.savedLeads.map((lead, idx) => (
                        <div key={idx} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group flex items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{lead.name}</h4>
                            <a href={lead.mapsUrl} target="_blank" className="text-[10px] font-black uppercase tracking-widest text-blue-600 mt-1 inline-block">Map Preview</a>
                          </div>
                          <button
                            onClick={() => toggleShortlist(lead)}
                            aria-label={`Remove ${lead.name} from shortlist`}
                            className="text-slate-200 dark:text-slate-700 hover:text-red-500 transition-colors shrink-0"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-20 text-center">
                      <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/50 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-6 h-6 text-slate-200 dark:text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                      <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                        {currentUser ? 'Bucket empty' : 'Log in to save leads'}
                      </p>
                    </div>
                  )}
                </div>
                {currentUser && currentUser.savedLeads.length > 0 && (
                  <div className="p-8 bg-slate-50/50 dark:bg-slate-800/30">
                    <button className="w-full bg-slate-950 dark:bg-blue-600 text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-blue-500 transition-all shadow-xl shadow-slate-200 dark:shadow-none">
                      Export {currentUser.savedLeads.length} Leads
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <AuthModal 
        isOpen={authModal.isOpen} 
        onClose={() => setAuthModal(prev => ({ ...prev, isOpen: false }))}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authModal.mode}
      />

      {/* Theme Switcher Button */}
      <div className="fixed bottom-8 right-8 z-[100]">
        <button
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="w-14 h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/10 hover:scale-110 active:scale-95 transition-all duration-300 group overflow-hidden"
        >
          <div className="relative w-6 h-6">
             <svg 
              className={`absolute inset-0 w-6 h-6 text-slate-900 transition-all duration-500 transform ${theme === 'light' ? 'translate-y-0 opacity-100 rotate-0' : 'translate-y-12 opacity-0 rotate-90'}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
            <svg 
              className={`absolute inset-0 w-6 h-6 text-yellow-400 transition-all duration-500 transform ${theme === 'dark' ? 'translate-y-0 opacity-100 rotate-0' : '-translate-y-12 opacity-0 -rotate-90'}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
        </button>
      </div>

      <footer className="bg-white dark:bg-slate-950 py-20 border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 text-center sm:text-left sm:flex items-center justify-between">
          <div className="flex items-center gap-3 justify-center sm:justify-start mb-8 sm:mb-0">
            <div className="w-8 h-8 bg-slate-950 dark:bg-white rounded-xl flex items-center justify-center">
              <div className="w-3 h-3 bg-white dark:bg-black rounded-full"></div>
            </div>
            <span className="font-extrabold text-slate-950 dark:text-white tracking-tightest">Scout</span>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-8 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            <a href="#" className="hover:text-slate-950 dark:hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-950 dark:hover:text-white transition-colors">Terms</a>
            <p className="">© 2024 Scout AI Inc.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

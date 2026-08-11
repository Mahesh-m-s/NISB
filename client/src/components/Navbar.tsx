import React from 'react';
import { Compass, Trophy, BookOpen, ShieldAlert, LogOut, Anchor, UserCheck } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentTeam: any;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentTeam,
  onLogout,
  onOpenAdmin
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0a0f1d]/90 backdrop-blur-md border-b border-amber-500/20 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Logo & Title */}
        <div 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 p-[2px] shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#0a0f1d] rounded-full flex items-center justify-center">
              <Anchor className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-wider gold-gradient-text">PROJECT ITHACA</h1>
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">NISB</span>
            </div>
            <p className="text-xs text-slate-400 tracking-widest font-mono">THE TECH ODYSSEY</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 md:gap-2 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'home' 
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Home</span>
          </button>

          {currentTeam && (
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'dashboard' || activeTab === 'island'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Journey</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'leaderboard' 
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Leaderboard</span>
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'rules' 
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20' 
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Rules</span>
          </button>

          <button
            onClick={onOpenAdmin}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'admin' 
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20' 
                : 'text-slate-400 hover:text-amber-400 hover:bg-slate-800/60'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </nav>

        {/* Current Team Badge & Logout */}
        {currentTeam ? (
          <div className="flex items-center gap-3">
            <div className="bg-slate-900/90 border border-amber-500/30 px-3 py-1.5 rounded-xl flex items-center gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-400 uppercase">{currentTeam.name}</p>
                <p className="text-xs text-slate-300 font-mono">
                  <span className="text-white font-bold text-sm">{currentTeam.journey_time}</span> YRS REMAINING
                </p>
              </div>
              <div className="text-xs bg-amber-500/10 text-amber-300 px-2 py-1 rounded border border-amber-500/20 font-mono">
                💡 {currentTeam.hints_remaining}/3
              </div>
            </div>

            <button
              onClick={onLogout}
              title="Logout Team"
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('home')}
            className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400 border border-amber-500/40 rounded-lg hover:bg-amber-500/10 transition-colors"
          >
            Team Login
          </button>
        )}
      </div>
    </header>
  );
};

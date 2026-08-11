import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, ArrowRight, ShieldCheck, Anchor } from 'lucide-react';
import { fetchJson } from '../services/api';

interface HomeProps {
  onLoginSuccess: (team: any) => void;
  setActiveTab: (tab: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onLoginSuccess, setActiveTab }) => {
  const [teamsList, setTeamsList] = useState<any[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [passcode, setPasscode] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  useEffect(() => {
    fetchJson('/api/teams/list')
      .then(setTeamsList)
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || !passcode) {
      setError('Please select your team name and enter passcode.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await fetchJson('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ teamName: selectedTeam, passcode })
      });

      if (data.team) {
        onLoginSuccess(data.team);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid passcode or team selection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col justify-between p-4 md:p-8 max-w-7xl mx-auto">
      {/* Hero Banner Section */}
      <div className="relative py-12 md:py-16 px-6 md:px-12 rounded-3xl bg-gradient-to-b from-[#0f172a] via-[#0b1224] to-[#070b19] border border-amber-500/25 shadow-2xl text-center overflow-hidden my-4">
        {/* Background Ambient Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-semibold uppercase tracking-widest mb-6">
          <Anchor className="w-4 h-4 text-amber-400" />
          <span>TECHNICAL GAMIFIED QUEST</span>
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight mb-4 text-slate-100">
          PROJECT <span className="gold-gradient-text">ITHACA</span>
        </h1>

        <p className="text-xl md:text-2xl font-serif italic text-amber-200/90 mb-6 font-light">
          "The Tech Odyssey"
        </p>

        <p className="max-w-2xl mx-auto text-sm md:text-base text-slate-300 leading-relaxed mb-8">
          Navigate your team of 3–4 members through 4 mythical islands by solving strategic technical challenges, algorithms, and ciphers. Lower your journey duration to reach Ithaca first.
        </p>

        {/* Prominent Journey Time Visual Callout */}
        <div className="max-w-md mx-auto bg-amber-500/10 border-2 border-amber-500/40 p-5 rounded-2xl shadow-xl shadow-amber-500/5 mb-8 animate-pulse-subtle">
          <p className="text-xs font-mono uppercase font-bold text-amber-400 tracking-widest mb-1">
            ODYSSEY STARTING PARAMETER
          </p>
          <p className="text-2xl md:text-3xl font-black text-white font-mono">
            Your journey begins with <span className="text-amber-400">20 years</span>.
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Correct answers reduce journey time • Incorrect answers increase journey time
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setShowLoginModal(true)}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-base bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-xl shadow-amber-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <span>Begin Journey / Team Login</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
          >
            View Event Rules
          </button>
        </div>
      </div>

      {/* Event Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-6">
        <div className="bg-[#0c1324] border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase">Event Date</p>
            <p className="text-sm font-bold text-slate-100">21st August 2026</p>
          </div>
        </div>

        <div className="bg-[#0c1324] border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase">Venue</p>
            <p className="text-sm font-bold text-slate-100">Sir MV Hall, NIE South</p>
          </div>
        </div>

        <div className="bg-[#0c1324] border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase">Event Timing</p>
            <p className="text-sm font-bold text-slate-100">5:30 PM – 7:30 PM</p>
          </div>
        </div>

        <div className="bg-[#0c1324] border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase">Organised By</p>
            <p className="text-sm font-bold text-slate-100">NISB Team</p>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-[#0e1628] border-2 border-amber-500/40 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100">Team Login</h3>
                  <p className="text-xs text-slate-400 font-mono">PROJECT ITHACA PORTAL</p>
                </div>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Select Team:</label>
                <select
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-3 text-slate-100 text-sm outline-none font-medium"
                >
                  <option value="">-- Choose your team --</option>
                  {teamsList.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">Team Passcode:</label>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter team passcode..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-3 text-slate-100 text-sm outline-none font-mono"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Default sample passcode e.g. "athena123", "hermes123"
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 transition-all uppercase tracking-wider mt-4"
              >
                {loading ? 'Authenticating...' : 'Enter Ithaca Quest'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

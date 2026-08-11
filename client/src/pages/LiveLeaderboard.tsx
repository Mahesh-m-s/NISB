import React, { useState, useEffect } from 'react';
import { fetchJson, socket } from '../services/api';
import { X } from 'lucide-react';

interface LiveLeaderboardProps {
  onClose: () => void;
}

export const LiveLeaderboard: React.FC<LiveLeaderboardProps> = ({ onClose }) => {
  const [teams, setTeams] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const data = await fetchJson('/api/leaderboard');
      setTeams(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    socket.on('event_update', handleUpdate);
    return () => {
      socket.off('event_update', handleUpdate);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#050814] text-slate-100 p-6 md:p-12 overflow-y-auto flex flex-col justify-between select-none">
      {/* Top Banner Header */}
      <div>
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-6 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/60 px-3 py-1 rounded border border-emerald-500/40">
                LIVE BROADCAST FEED
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-wider text-slate-100 uppercase mt-2">
              PROJECT <span className="gold-gradient-text">ITHACA</span>
            </h1>
            <p className="text-lg md:text-xl font-serif text-amber-200 tracking-widest uppercase italic">
              THE TECH ODYSSEY — LIVE JOURNEY LEADERBOARD
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-2xl text-slate-400 hover:text-white transition-colors"
            title="Close Fullscreen Live View"
          >
            <X className="w-8 h-8" />
          </button>
        </div>

        {/* High-Contrast Projector Table */}
        <div className="bg-[#0a0f20] border-2 border-amber-500/40 rounded-3xl overflow-hidden shadow-2xl">
          <table className="w-full text-left">
            <thead className="bg-[#040712] border-b-2 border-amber-500/30 text-amber-400 font-mono uppercase text-lg md:text-xl">
              <tr>
                <th className="py-5 px-8 text-center w-24">RANK</th>
                <th className="py-5 px-8">TEAM NAME</th>
                <th className="py-5 px-8 text-center">STAGE</th>
                <th className="py-5 px-8 text-right">YEARS REMAINING</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-800/80 font-bold text-xl md:text-3xl">
              {teams.map((t, idx) => {
                const rank = idx + 1;
                const isRank1 = rank === 1;
                const isRank2 = rank === 2;
                const isRank3 = rank === 3;

                return (
                  <tr
                    key={t.id}
                    className={`transition-colors ${
                      isRank1 ? 'bg-amber-500/15 text-amber-200' :
                      isRank2 ? 'bg-slate-800/40 text-slate-200' :
                      isRank3 ? 'bg-amber-950/30 text-amber-300' :
                      'hover:bg-slate-900/40 text-slate-300'
                    }`}
                  >
                    <td className="py-5 px-8 text-center font-mono font-black">
                      <span className={`w-12 h-12 rounded-xl inline-flex items-center justify-center text-xl md:text-2xl shadow-lg ${
                        isRank1 ? 'bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 font-black' :
                        isRank2 ? 'bg-slate-400 text-slate-950 font-bold' :
                        isRank3 ? 'bg-amber-700 text-amber-100 font-bold' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {rank}
                      </span>
                    </td>

                    <td className="py-5 px-8 font-black uppercase tracking-wide">
                      {t.name}
                      {t.is_completed === 1 && (
                        <span className="ml-4 text-sm bg-emerald-500 text-slate-950 px-3 py-1 rounded-full font-mono font-extrabold uppercase">
                          ATHACA REACHED ✓
                        </span>
                      )}
                    </td>

                    <td className="py-5 px-8 text-center font-mono text-lg md:text-xl text-slate-400">
                      Stage {Math.min(t.current_island || 1, 4)} / 4
                    </td>

                    <td className="py-5 px-8 text-right font-mono font-black text-3xl md:text-5xl gold-gradient-text">
                      {t.journey_time} YRS
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Projector Footer Notice */}
      <div className="mt-8 text-center border-t border-amber-500/20 pt-6">
        <p className="text-xl md:text-3xl font-black font-mono text-amber-400 uppercase tracking-widest">
          ★ LOWEST JOURNEY TIME WINS ★
        </p>
        <p className="text-xs text-slate-400 font-mono mt-1 uppercase">
          PROJECT ITHACA • LIVE EVENT DASHBOARD • NISB 2026
        </p>
      </div>
    </div>
  );
};

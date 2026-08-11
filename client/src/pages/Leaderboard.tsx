import React, { useState, useEffect } from 'react';
import { fetchJson, socket } from '../services/api';
import { Trophy, Monitor } from 'lucide-react';

interface LeaderboardProps {
  onOpenLiveMode: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ onOpenLiveMode }) => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadLeaderboard = async () => {
    try {
      const data = await fetchJson('/api/leaderboard');
      setTeams(data);
    } catch (err) {
      console.error('Error loading leaderboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();

    // Socket.io real-time listener for live updates
    const handleUpdate = () => {
      loadLeaderboard();
    };

    socket.on('event_update', handleUpdate);
    return () => {
      socket.off('event_update', handleUpdate);
    };
  }, []);

  const formatDuration = (start?: number, end?: number) => {
    if (!start || !end) return 'In Progress';
    const totalSecs = Math.floor((end - start) / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30">
              OFFICIAL EVENT STANDINGS
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-100 uppercase tracking-tight">
            ITHACA <span className="gold-gradient-text">LEADERBOARD</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Sorted by: Lowest Journey Time ➔ Completion Time ➔ Fewest Hints Used
          </p>
        </div>

        {/* Live Projector Mode Launch Button */}
        <button
          onClick={onOpenLiveMode}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-xl shadow-amber-500/20 transition-all transform hover:scale-105"
        >
          <Monitor className="w-4 h-4" />
          <span>Launch Live Projector Display</span>
        </button>
      </div>

      {/* Top 3 Podium Highlighting */}
      {!loading && teams.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
          {/* Rank 2 (Silver) */}
          <div className="bg-[#0b1324] border-2 border-slate-400/40 p-5 rounded-2xl text-center shadow-xl order-2 md:order-1">
            <div className="w-10 h-10 rounded-full bg-slate-400 text-slate-950 font-black text-lg flex items-center justify-center mx-auto mb-2 shadow-md">
              2
            </div>
            <p className="text-xs font-mono text-slate-400 uppercase font-bold">SILVER MEDALIST</p>
            <p className="text-xl font-black text-slate-100 mt-1 uppercase">{teams[1]?.name}</p>
            <p className="text-2xl font-black gold-gradient-text font-mono mt-2">
              {teams[1]?.journey_time} YRS
            </p>
            <p className="text-[10px] text-slate-400 font-mono mt-1">Hints Used: {teams[1]?.hints_used}/3</p>
          </div>

          {/* Rank 1 (Gold) */}
          <div className="bg-gradient-to-b from-[#181a28] to-[#0d1424] border-2 border-amber-400 p-6 rounded-2xl text-center shadow-2xl shadow-amber-500/20 order-1 md:order-2 transform md:-translate-y-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-amber-200 text-slate-950 font-black text-xl flex items-center justify-center mx-auto mb-2 shadow-lg">
              👑 1
            </div>
            <p className="text-xs font-mono text-amber-400 uppercase font-bold tracking-widest">ODYSSEY LEADER</p>
            <p className="text-2xl font-black text-white mt-1 uppercase">{teams[0]?.name}</p>
            <p className="text-4xl font-black gold-gradient-text font-mono mt-2">
              {teams[0]?.journey_time} YRS
            </p>
            <p className="text-xs text-amber-300/80 font-mono mt-1">Hints Used: {teams[0]?.hints_used}/3</p>
          </div>

          {/* Rank 3 (Bronze) */}
          <div className="bg-[#0b1324] border-2 border-amber-700/40 p-5 rounded-2xl text-center shadow-xl order-3">
            <div className="w-10 h-10 rounded-full bg-amber-700 text-amber-100 font-black text-lg flex items-center justify-center mx-auto mb-2 shadow-md">
              3
            </div>
            <p className="text-xs font-mono text-amber-600 uppercase font-bold">BRONZE MEDALIST</p>
            <p className="text-xl font-black text-slate-100 mt-1 uppercase">{teams[2]?.name}</p>
            <p className="text-2xl font-black gold-gradient-text font-mono mt-2">
              {teams[2]?.journey_time} YRS
            </p>
            <p className="text-[10px] text-slate-400 font-mono mt-1">Hints Used: {teams[2]?.hints_used}/3</p>
          </div>
        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#080d19] text-xs font-mono text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-4 px-6">Rank</th>
                <th className="py-4 px-6">Team Name</th>
                <th className="py-4 px-6">Stage</th>
                <th className="py-4 px-6 text-right">Remaining Years</th>
                <th className="py-4 px-6 text-center">Completion Time</th>
                <th className="py-4 px-6 text-center">Hints Used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {teams.map((t, idx) => {
                const rank = idx + 1;

                return (
                  <tr 
                    key={t.id}
                    className={`transition-colors ${
                      rank === 1 ? 'bg-amber-500/10 hover:bg-amber-500/15' :
                      rank === 2 ? 'bg-slate-800/30 hover:bg-slate-800/50' :
                      rank === 3 ? 'bg-amber-950/20 hover:bg-amber-950/30' :
                      'hover:bg-slate-800/20'
                    }`}
                  >
                    <td className="py-4 px-6 font-mono font-bold">
                      <span className={`w-7 h-7 rounded-lg inline-flex items-center justify-center ${
                        rank === 1 ? 'bg-amber-500 text-slate-950' :
                        rank === 2 ? 'bg-slate-400 text-slate-950' :
                        rank === 3 ? 'bg-amber-700 text-slate-100' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {rank}
                      </span>
                    </td>

                    <td className="py-4 px-6 font-bold text-slate-100 uppercase">
                      {t.name}
                      {t.is_completed === 1 && (
                        <span className="ml-2 text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-mono">
                          FINISHER ✓
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-xs text-slate-300 font-mono">
                      Stage {Math.min(t.current_island || 1, 4)} / 4
                    </td>

                    <td className="py-4 px-6 text-right font-mono font-extrabold text-base gold-gradient-text">
                      {t.journey_time} YRS
                    </td>

                    <td className="py-4 px-6 text-center text-xs font-mono text-slate-400">
                      {formatDuration(t.start_time, t.end_time)}
                    </td>

                    <td className="py-4 px-6 text-center font-mono text-xs text-amber-400">
                      💡 {t.hints_used} / 3
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


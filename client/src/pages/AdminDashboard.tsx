
import React, { useState, useEffect } from 'react';
import { fetchJson, socket } from '../services/api';
import { ShieldCheck, Edit3 } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminPin, setAdminPin] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  const [overviewData, setOverviewData] = useState<any>(null);

  // Manual Adjust Modal
  const [adjustingTeamId, setAdjustingTeamId] = useState<string | null>(null);
  const [newTimeInput, setNewTimeInput] = useState<string>('');

  const loadAdminData = async () => {
    try {
      const data = await fetchJson('/api/admin/overview');
      setOverviewData(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      loadAdminData();

      const handleUpdate = () => {
        loadAdminData();
      };
      socket.on('event_update', handleUpdate);
      return () => {
        socket.off('event_update', handleUpdate);
      };
    }
  }, [isAdminAuthenticated]);

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === 'admin123' || adminPin === 'admin') {
      setIsAdminAuthenticated(true);
      setPinError('');
    } else {
      setPinError('Invalid Admin Passcode (Default: admin123)');
    }
  };

  const handleAdjustTime = async (teamId: string) => {
    if (!newTimeInput) return;
    await fetchJson('/api/admin/adjust-time', {
      method: 'POST',
      body: JSON.stringify({ teamId, newTime: parseFloat(newTimeInput) })
    });
    setAdjustingTeamId(null);
    setNewTimeInput('');
    loadAdminData();
  };

  const handleSetIsland = async (teamId: string, islandId: number) => {
    await fetchJson('/api/admin/set-island', {
      method: 'POST',
      body: JSON.stringify({ teamId, islandId })
    });
    loadAdminData();
  };

  const handleResetTeam = async (teamId: string) => {
    if (window.confirm(`Are you sure you want to reset all progress for this team?`)) {
      await fetchJson('/api/admin/reset-team', {
        method: 'POST',
        body: JSON.stringify({ teamId })
      });
      loadAdminData();
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-slate-900/90 border-2 border-amber-500/40 rounded-3xl shadow-2xl text-center">
        <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500 flex items-center justify-center mx-auto mb-4 text-amber-400">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-black text-slate-100 uppercase tracking-wider mb-2">ORGANIZER CONTROL PANEL</h2>
        <p className="text-xs text-slate-400 font-mono mb-6">ADMIN AUTHENTICATION REQUIRED</p>

        {pinError && (
          <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs rounded-xl font-mono">
            {pinError}
          </div>
        )}

        <form onSubmit={handleAdminAuth} className="space-y-4">
          <input
            type="password"
            value={adminPin}
            onChange={(e) => setAdminPin(e.target.value)}
            placeholder="Enter organizer passcode (admin123)..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-3 text-slate-100 text-center text-sm outline-none font-mono"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold text-sm bg-amber-500 hover:bg-amber-400 text-slate-950 uppercase tracking-wider transition-colors shadow-lg shadow-amber-500/20"
          >
            Access Organizer Console
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
      {/* Admin Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-widest bg-rose-500/10 px-2.5 py-1 rounded border border-rose-500/30">
              ORGANIZER ACCESS ACTIVE
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-100 uppercase tracking-tight">
            ADMIN & LIVE CONTROLS
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Manage teams, override journey time, lock/unlock island stages
          </p>
        </div>

        <button
          onClick={() => setIsAdminAuthenticated(false)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-xl border border-slate-700 transition-colors"
        >
          Exit Admin Console
        </button>
      </div>

      {/* Teams Admin Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800 font-mono text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center justify-between">
          <span>TEAMS MONITOR & STAGE CONTROL</span>
          <span className="text-slate-400">{overviewData?.teams?.length || 0} TEAMS REGISTERED</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#080d19] font-mono text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Team</th>
                <th className="py-3.5 px-4 text-center">Unlocked Stage</th>
                <th className="py-3.5 px-4 text-right">Journey Time</th>
                <th className="py-3.5 px-4 text-center">Hints Left</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-medium">
              {(overviewData?.teams || []).map((team: any) => (
                <tr key={team.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-100 uppercase text-sm">{team.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Members: {(team.members || []).join(', ')}
                    </p>
                  </td>

                  <td className="py-4 px-4 text-center font-mono">
                    <div className="inline-flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded-lg">
                      <span>Stage {team.islands_unlocked}</span>
                    </div>
                  </td>

                  <td className="py-4 px-4 text-right font-mono font-extrabold text-sm gold-gradient-text">
                    {adjustingTeamId === team.id ? (
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="number"
                          step="0.5"
                          value={newTimeInput}
                          onChange={(e) => setNewTimeInput(e.target.value)}
                          className="w-20 bg-slate-950 border border-amber-500 rounded px-2 py-1 text-slate-100 text-xs font-mono"
                        />
                        <button
                          onClick={() => handleAdjustTime(team.id)}
                          className="bg-amber-500 text-slate-950 font-bold px-2 py-1 rounded text-[10px]"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-2">
                        <span>{team.journey_time} YRS</span>
                        <button
                          onClick={() => {
                            setAdjustingTeamId(team.id);
                            setNewTimeInput(team.journey_time.toString());
                          }}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-amber-400"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>

                  <td className="py-4 px-4 text-center font-mono text-amber-400">
                    💡 {team.hints_remaining} / 3
                  </td>

                  <td className="py-4 px-4 text-center space-x-1">
                    <button
                      onClick={() => handleSetIsland(team.id, Math.min(4, team.islands_unlocked + 1))}
                      className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded text-[10px] font-mono hover:bg-emerald-500/30"
                    >
                      Unlock Next
                    </button>
                    <button
                      onClick={() => handleResetTeam(team.id)}
                      className="px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded text-[10px] font-mono hover:bg-rose-500/30"
                    >
                      Reset Team
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

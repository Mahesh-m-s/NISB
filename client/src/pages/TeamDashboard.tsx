import React from 'react';
import { ProgressTracker, ISLAND_NAMES } from '../components/ProgressTracker';
import { ArrowRight, Compass, Users } from 'lucide-react';

interface TeamDashboardProps {
  team: any;
  onNavigateToIsland: (islandId: number) => void;
}

export const TeamDashboard: React.FC<TeamDashboardProps> = ({ team, onNavigateToIsland }) => {
  if (!team) return null;

  const currentIslandId = Math.min(team.current_island || 1, 4);
  const currentIslandInfo = ISLAND_NAMES.find(i => i.id === currentIslandId);
  const isAllCompleted = team.is_completed || team.islands_unlocked > 4;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30">
                ACTIVE TEAM DASHBOARD
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-100 uppercase tracking-tight">
              TEAM: <span className="gold-gradient-text">{team.name}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-400">
              <Users className="w-4 h-4 text-amber-400" />
              <span>Members: {(team.members || []).join(' • ')}</span>
            </div>
          </div>

          {/* Prominent Journey Time Display */}
          <div className="bg-[#0b1222] border-2 border-amber-500/40 p-5 rounded-2xl text-center md:text-right shadow-xl min-w-[200px]">
            <p className="text-[11px] font-mono uppercase text-slate-400 font-bold tracking-widest">
              REMAINING JOURNEY
            </p>
            <p className="text-4xl md:text-5xl font-black gold-gradient-text font-mono my-1">
              {team.journey_time}
            </p>
            <p className="text-xs font-mono text-amber-400 font-bold tracking-widest uppercase">
              YEARS REMAINING
            </p>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
          {/* Current Island Card */}
          <div className="bg-[#0b1324] border border-slate-800 p-4 rounded-2xl">
            <p className="text-xs font-mono uppercase text-slate-400 mb-1">CURRENT ISLAND STAGE</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentIslandInfo?.icon}</span>
              <p className="text-base font-bold text-slate-100">{currentIslandInfo?.name}</p>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-mono">{currentIslandInfo?.theme}</p>
          </div>

          {/* Hints Remaining */}
          <div className="bg-[#0b1324] border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-mono uppercase text-slate-400 mb-1">HINTS REMAINING</p>
              <p className="text-2xl font-bold text-amber-400 font-mono">
                💡 {team.hints_remaining} / 3
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono">Standard hints pool</p>
            </div>
          </div>

          {/* Island Completion Status */}
          <div className="bg-[#0b1324] border border-slate-800 p-4 rounded-2xl">
            <p className="text-xs font-mono uppercase text-slate-400 mb-2">PROGRESSION SUMMARY</p>
            <div className="space-y-1 text-xs font-mono">
              {ISLAND_NAMES.map((is) => {
                const isDone = is.id < team.islands_unlocked || team.is_completed;
                const isCur = is.id === currentIslandId && !team.is_completed;
                return (
                  <div key={is.id} className="flex items-center justify-between">
                    <span className={isDone ? 'text-emerald-400 font-bold' : isCur ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                      {isDone ? '✓' : isCur ? '➔' : '🔒'} {is.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Start / Continue Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={() => onNavigateToIsland(currentIslandId)}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black text-base bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-xl shadow-amber-500/25 transition-all transform hover:-translate-y-0.5 uppercase tracking-wider"
          >
            <Compass className="w-5 h-5" />
            <span>{isAllCompleted ? 'View Final Odyssey Results' : `Continue to ${currentIslandInfo?.name}`}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Odyssey Progress Bar */}
      <ProgressTracker 
        currentIsland={currentIslandId} 
        islandsUnlocked={team.islands_unlocked}
        isCompleted={team.is_completed}
        onSelectIsland={onNavigateToIsland}
      />
    </div>
  );
};

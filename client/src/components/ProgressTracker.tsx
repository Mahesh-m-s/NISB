import React from 'react';
import { Check, Lock, ChevronRight } from 'lucide-react';

interface ProgressTrackerProps {
  currentIsland: number;
  islandsUnlocked: number;
  isCompleted?: boolean;
  onSelectIsland?: (islandId: number) => void;
}

export const ISLAND_NAMES = [
  { id: 1, name: "Lotus Island", icon: "🌸", theme: "Lotus / Peaceful" },
  { id: 2, name: "Cyclop's Island", icon: "👁", theme: "Cyclops / Obstacle" },
  { id: 3, name: "Sirens Island", icon: "🎵", theme: "Sirens / Mysterious" },
  { id: 4, name: "Witch's Island", icon: "🧙", theme: "Witch / Transformation" },
];

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  currentIsland,
  islandsUnlocked,
  isCompleted = false,
  onSelectIsland
}) => {
  return (
    <div className="w-full bg-[#0d1527] border border-amber-500/20 rounded-2xl p-4 md:p-6 shadow-xl my-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold tracking-widest text-amber-400 uppercase font-mono">
          ODYSSEY PROGRESSION ROUTE
        </h3>
        <span className="text-xs text-slate-400 font-mono">
          STAGE {Math.min(currentIsland, 4)} OF 4
        </span>
      </div>

      {/* Horizontal Flow Container */}
      <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-2 overflow-x-auto py-2">
        {/* START Point */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300">
              START
            </div>
            <span className="text-[10px] text-slate-400 font-mono mt-1">20 Yrs</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-600 hidden sm:block" />
        </div>

        {/* 4 Islands */}
        {ISLAND_NAMES.map((island) => {
          const isUnlocked = island.id <= islandsUnlocked;
          const isCurrent = island.id === currentIsland && !isCompleted;
          const isDone = island.id < islandsUnlocked || isCompleted;

          return (
            <React.Fragment key={island.id}>
              <div 
                onClick={() => {
                  if (isUnlocked && onSelectIsland) {
                    onSelectIsland(island.id);
                  }
                }}
                className={`flex-1 min-w-[130px] p-3 rounded-xl border transition-all flex flex-col items-center text-center relative ${
                  isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                } ${
                  isCurrent 
                    ? 'bg-amber-500/10 border-amber-400 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/50' 
                    : isDone
                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{island.icon}</span>
                  {isDone ? (
                    <span className="bg-emerald-500 text-slate-950 text-[10px] font-bold p-0.5 rounded-full">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : !isUnlocked ? (
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                  ) : null}
                </div>

                <p className={`text-xs font-bold ${isCurrent ? 'text-amber-300' : isDone ? 'text-emerald-300' : 'text-slate-400'}`}>
                  {island.name}
                </p>

                <span className="text-[9px] uppercase font-mono mt-1 text-slate-400">
                  {isDone ? 'Completed' : isCurrent ? 'Active Stage' : 'Locked'}
                </span>
              </div>

              {island.id < 4 && (
                <ChevronRight className="w-4 h-4 text-slate-600 hidden sm:block flex-shrink-0" />
              )}
            </React.Fragment>
          );
        })}

        {/* RETURN TO ITHACA */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <ChevronRight className="w-4 h-4 text-slate-600 hidden sm:block" />
          <div className={`flex flex-col items-center p-3 rounded-xl border min-w-[130px] ${
            isCompleted 
              ? 'bg-amber-500 border-amber-300 text-slate-950 font-bold shadow-lg shadow-amber-500/30' 
              : 'bg-slate-900/40 border-slate-800 text-slate-500'
          }`}>
            <div className="flex items-center gap-1 mb-1">
              <span className="text-lg">🏛</span>
              {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
            </div>
            <p className="text-xs font-bold">Return to Ithaca</p>
            <span className="text-[9px] font-mono uppercase mt-1">
              {isCompleted ? 'VICTORY' : 'FINAL DESTINATION'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

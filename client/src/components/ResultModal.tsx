import React from 'react';
import { CheckCircle2, XCircle, ArrowRight, Clock, Trophy } from 'lucide-react';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  resultData: {
    isCorrect: boolean;
    timeBefore: number;
    timeAfter: number;
    timeDelta: number;
    explanation?: string;
    islandComplete?: boolean;
    nextUnlocked?: number;
  } | null;
  islandName: string;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  isOpen,
  onClose,
  resultData,
  islandName
}) => {
  if (!isOpen || !resultData) return null;

  const { isCorrect, timeBefore, timeAfter, timeDelta, explanation, islandComplete } = resultData;
  const absDelta = Math.abs(timeDelta);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`border-2 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden bg-[#0c1426] ${
        isCorrect ? 'border-emerald-500/50 shadow-emerald-500/10' : 'border-rose-500/50 shadow-rose-500/10'
      }`}>
        {/* Top Status Icon */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-lg ${
            isCorrect ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500' : 'bg-rose-500/20 text-rose-400 border-2 border-rose-500'
          }`}>
            {isCorrect ? <CheckCircle2 className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
          </div>

          <h3 className={`text-2xl font-black uppercase tracking-wider ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isCorrect ? 'Correct Answer!' : 'Incorrect Answer!'}
          </h3>
          <p className="text-xs text-slate-400 font-mono mt-1 uppercase tracking-widest">{islandName}</p>
        </div>

        {/* Dynamic Journey Time Change Box */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 mb-6 text-center">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-mono mb-2 flex items-center justify-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-400" />
            JOURNEY TIME UPDATE
          </p>

          <div className="flex items-center justify-center gap-4 text-2xl md:text-3xl font-black font-mono my-2">
            <span className="text-slate-400">{timeBefore.toFixed(1)}</span>
            <ArrowRight className="w-6 h-6 text-amber-400" />
            <span className={isCorrect ? 'text-emerald-400 font-extrabold' : 'text-rose-400 font-extrabold'}>
              {timeAfter.toFixed(1)} YEARS
            </span>
          </div>

          <p className={`text-sm font-bold mt-2 ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isCorrect 
              ? `✨ You saved ${absDelta.toFixed(1)} year${absDelta === 1 ? '' : 's'}!` 
              : `⚠️ Journey increased by +${absDelta.toFixed(1)} year${absDelta === 1 ? '' : 's'}!`}
          </p>
        </div>

        {/* Island Complete Highlight if applicable */}
        {islandComplete && (
          <div className="bg-gradient-to-r from-amber-500/20 via-amber-400/20 to-amber-600/20 border border-amber-400/50 p-4 rounded-xl mb-6 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-300 uppercase font-mono">ISLAND COMPLETE ✓</p>
              <p className="text-xs text-slate-200">You have completed all requirements for {islandName}!</p>
            </div>
          </div>
        )}

        {/* Explanation text */}
        {explanation && (
          <div className="text-xs text-slate-300 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80 mb-6">
            <span className="font-semibold text-amber-400 block mb-1">Knowledge Scroll:</span>
            <p>{explanation}</p>
          </div>
        )}

        {/* Close / Action Button */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 transition-all uppercase tracking-wider"
        >
          {islandComplete ? 'View Island Summary' : 'Continue Journey'}
        </button>
      </div>
    </div>
  );
};

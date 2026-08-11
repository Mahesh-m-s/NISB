import React from 'react';
import { Lightbulb, Check, X } from 'lucide-react';

interface HintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLotusFreeHint?: boolean;
  hintsRemaining: number;
}

export const HintModal: React.FC<HintModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLotusFreeHint = false,
  hintsRemaining
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-[#0e1628] border-2 border-amber-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">
              {isLotusFreeHint ? "Use Athena's Scroll Free Hint?" : "Use 1 Standard Hint?"}
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              {isLotusFreeHint ? "Free Bonus Hint (Island 1 Only)" : `${hintsRemaining} Standard Hint(s) Remaining`}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
          {isLotusFreeHint
            ? "This will consume your free Athena's Scroll bonus hint for Island 1. It will not reduce your 3 standard hints."
            : "Using a hint will decrease your remaining standard hints by 1. Are you sure you want to reveal the hint for this question?"}
        </p>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Cancel</span>
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-md shadow-amber-500/20"
          >
            <Check className="w-4 h-4" />
            <span>Yes, use hint</span>
          </button>
        </div>
      </div>
    </div>
  );
};

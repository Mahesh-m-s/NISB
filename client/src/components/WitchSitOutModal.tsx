import React, { useState } from 'react';
import { Check } from 'lucide-react';

interface WitchSitOutModalProps {
  isOpen: boolean;
  members: string[];
  onSelectMember: (memberName: string) => void;
  questionId: string;
  hasBypassBlessing?: boolean;
  onUseBypassBlessing?: () => void;
}

export const WitchSitOutModal: React.FC<WitchSitOutModalProps> = ({
  isOpen,
  members = [],
  onSelectMember,
  questionId: _questionId,
  hasBypassBlessing = false,
  onUseBypassBlessing
}) => {
  const [selected, setSelected] = useState<string>('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="bg-[#120b22] border-2 border-purple-500/50 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl shadow-purple-950/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-2xl">
            🧙
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">Witch's Transformation</h3>
            <p className="text-xs text-purple-300 font-mono">INCORRECT ANSWER PENALTY</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 mb-4 leading-relaxed">
          The witch of Aeaea requires one member to sit out <strong className="text-purple-300">ONLY for the next immediate question</strong>. After that question, the member becomes fully eligible again.
        </p>

        {hasBypassBlessing && onUseBypassBlessing && (
          <div className="bg-purple-950/60 border border-purple-500/40 p-3 rounded-xl mb-4 text-xs">
            <span className="text-amber-400 font-bold block mb-1">✨ The Blessing Active!</span>
            <p className="text-purple-200 mb-2">You have unlocked The Blessing reward which can bypass this sit-out restriction.</p>
            <button
              onClick={onUseBypassBlessing}
              className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition-colors"
            >
              Use Blessing to Bypass Sit-Out
            </button>
          </div>
        )}

        <div className="space-y-2 mb-6">
          <label className="block text-xs font-mono text-slate-400 uppercase">Select Member to Sit Out:</label>
          {members.map((member) => (
            <button
              key={member}
              onClick={() => setSelected(member)}
              className={`w-full p-3 rounded-xl text-left text-xs font-medium border transition-all flex items-center justify-between ${
                selected === member
                  ? 'bg-purple-600/30 border-purple-400 text-purple-200 ring-1 ring-purple-400/50'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <span>{member}</span>
              {selected === member && <Check className="w-4 h-4 text-purple-400" />}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            if (selected) {
              onSelectMember(selected);
            }
          }}
          disabled={!selected}
          className="w-full py-2.5 rounded-xl font-bold text-sm bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white transition-all shadow-md shadow-purple-600/30 uppercase tracking-wider"
        >
          Confirm Member Sit-Out
        </button>
      </div>
    </div>
  );
};

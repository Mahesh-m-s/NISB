import React, { useState } from 'react';
import { Award, Sparkles, Send, Zap, ShieldCheck } from 'lucide-react';

interface PreRoundCardProps {
  islandId: number;
  islandName: string;
  onPreRoundSubmitted: (islandId: number, selectedOption: string) => Promise<any>;
  onWitchChoiceSelected?: (choice: 'bypass' | 'time') => Promise<void>;
  team: any;
}

const PREROUND_DATA: Record<number, { title: string; rewardName: string; rewardDesc: string; question: string; options: string[] }> = {
  1: {
    title: "Lotus Pre-Round Challenge",
    rewardName: "Athena's Scroll",
    rewardDesc: "Grants 1 additional FREE hint during Island 1.",
    question: "Athena's Scroll: In Greek mythology, who was the Goddess of Wisdom and Strategy that guided Odysseus?",
    options: ['A. Aphrodite', 'B. Athena', 'C. Hera', 'D. Artemis']
  },
  2: {
    title: "Cyclop's Pre-Round Challenge",
    rewardName: "Cyclops Eye",
    rewardDesc: "Allows the team to eliminate ONE incorrect option from an MCQ during Island 2.",
    question: "Cyclops Eye: What was the name of the famous one-eyed Cyclops trapped by Odysseus in his cave?",
    options: ['A. Polyphemus', 'B. Argus', 'C. Cerberus', 'D. Minotaur']
  },
  3: {
    title: "Sirens Pre-Round Challenge",
    rewardName: "Hermes' Sandals",
    rewardDesc: "Reduces remaining journey time by 2.0 Years! (Caution: 1 option is secretly a Hidden Siren Trap with +3 Years penalty!)",
    question: "Hermes' Sandals: How did Odysseus protect his crew from hearing the enchanting, dangerous song of the Sirens?",
    options: ['A. Covered their ears with beeswax', 'B. Tied earmuffs made of fleece', 'C. Played loud drums on the ship', 'D. Cast a silence spell']
  },
  4: {
    title: "Witch's Pre-Round Challenge",
    rewardName: "The Blessing",
    rewardDesc: "Provides choice of: (1) Bypass sit-out restriction OR (2) Reduce remaining journey time by 3.0 Years.",
    question: "The Blessing: Which famous enchantress and witch lived on the island of Aeaea and turned Odysseus' men into swine?",
    options: ['A. Medusa', 'B. Circe', 'C. Hecate', 'D. Calypso']
  }
};

export const PreRoundCard: React.FC<PreRoundCardProps> = ({
  islandId,
  islandName: _islandName,
  onPreRoundSubmitted,
  onWitchChoiceSelected,
  team
}) => {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [witchChoiceSubmitting, setWitchChoiceSubmitting] = useState<boolean>(false);

  const info = PREROUND_DATA[islandId];
  if (!info) return null;

  const isAttempted = (
    (islandId === 1 && team.preround_1_attempted) ||
    (islandId === 2 && team.preround_2_attempted) ||
    (islandId === 3 && team.preround_3_attempted) ||
    (islandId === 4 && team.preround_4_attempted)
  );

  const rewardEarned = (
    (islandId === 1 && team.lotus_reward_earned) ||
    (islandId === 2 && team.cyclop_reward_earned) ||
    (islandId === 3 && team.sirens_reward_earned) ||
    (islandId === 4 && team.witch_reward_earned)
  );

  const handleSubmit = async () => {
    if (!selectedOption) return;
    setSubmitting(true);
    try {
      const res = await onPreRoundSubmitted(islandId, selectedOption);
      setResult(res);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWitchChoice = async (choice: 'bypass' | 'time') => {
    if (!onWitchChoiceSelected) return;
    setWitchChoiceSubmitting(true);
    try {
      await onWitchChoiceSelected(choice);
    } finally {
      setWitchChoiceSubmitting(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#11192e] to-[#0d1424] border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl mb-8 relative overflow-hidden">
      <div className="flex items-center gap-2 mb-2">
        <Award className="w-5 h-5 text-amber-400" />
        <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
          PRE-ROUND GK REWARD CHALLENGE
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <span>{info.rewardName}</span>
            {rewardEarned && <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded font-mono">UNLOCKED ✓</span>}
          </h2>
          <p className="text-xs text-slate-300 mt-1">{info.rewardDesc}</p>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-xl flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-amber-300 font-medium">Island {islandId} Bonus</span>
        </div>
      </div>

      {!isAttempted && !result ? (
        <div>
          <p className="text-sm font-medium text-slate-200 mb-4">{info.question}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
            {info.options.map((opt) => {
              const letter = opt.charAt(0);
              const isSelected = selectedOption === letter;
              return (
                <button
                  key={opt}
                  onClick={() => setSelectedOption(letter)}
                  className={`p-3.5 rounded-xl text-left border transition-all text-sm flex items-center gap-3 ${
                    isSelected 
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold ring-1 ring-amber-400/50' 
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <span className={`w-6 h-6 rounded flex items-center justify-center font-mono text-xs ${
                    isSelected ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {letter}
                  </span>
                  <span>{opt.substring(3)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={submitting || !selectedOption}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40 transition-all shadow-md shadow-amber-500/20"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Claiming...' : 'Submit GK Answer'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            {rewardEarned ? (
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500 flex items-center justify-center text-rose-400">
                <Zap className="w-6 h-6" />
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-slate-100">
                {rewardEarned ? `Reward Unlocked: ${info.rewardName}` : 'Pre-round Challenge Completed'}
              </p>
              <p className="text-xs text-slate-400">
                {result?.message || (rewardEarned ? info.rewardDesc : 'No reward earned.')}
              </p>
            </div>
          </div>

          {/* Island 4 Witch Blessing Choice Modal */}
          {islandId === 4 && rewardEarned && !team.witch_reward_choice && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-xs font-bold text-amber-300 uppercase font-mono mb-3">
                SELECT YOUR WITCH BLESSING EFFECT:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  onClick={() => handleWitchChoice('bypass')}
                  disabled={witchChoiceSubmitting}
                  className="p-3 bg-purple-950/40 hover:bg-purple-900/50 border border-purple-500/40 rounded-xl text-left transition-all"
                >
                  <p className="text-xs font-bold text-purple-200">1. Bypass Sit-Out Restriction</p>
                  <p className="text-[11px] text-purple-300/80 mt-1">Allows selected sitting-out member to assist immediately on next question.</p>
                </button>

                <button
                  onClick={() => handleWitchChoice('time')}
                  disabled={witchChoiceSubmitting}
                  className="p-3 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/40 rounded-xl text-left transition-all"
                >
                  <p className="text-xs font-bold text-amber-200">2. Reduce Journey Time (-3.0 Yrs)</p>
                  <p className="text-[11px] text-amber-300/80 mt-1">Subtracts 3.0 full years from your total remaining journey duration.</p>
                </button>
              </div>
            </div>
          )}

          {islandId === 4 && team.witch_reward_choice && (
            <div className="mt-3 text-xs font-mono text-purple-300 bg-purple-950/30 p-2 rounded border border-purple-500/30">
              Active Blessing Choice: {team.witch_reward_choice === 'time' ? 'Reduced 3.0 Years Journey Time' : 'Bypass Sit-Out Restriction Enabled'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

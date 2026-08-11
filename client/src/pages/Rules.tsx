import React from 'react';
import { BookOpen, Clock, Lightbulb, Trophy, Anchor } from 'lucide-react';

export const Rules: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
      {/* Rules Banner Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30">
              OFFICIAL GAME SPECIFICATIONS
            </span>
            <h1 className="text-3xl font-black text-slate-100 uppercase tracking-tight mt-1">
              ODYSSEY RULES & SCORING
            </h1>
          </div>
        </div>
        <p className="text-xs text-slate-400 font-mono mt-1">
          PROJECT ITHACA • Technical Quest Guidelines for Live Event
        </p>
      </div>

      {/* Rules Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Game Concept Card */}
        <div className="bg-[#0c1426] border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase font-mono">
            <Clock className="w-4 h-4" />
            <span>1. Journey Time Mechanics</span>
          </div>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed">
            <li>Every team starts the odyssey with <strong className="text-amber-300">20.0 Years</strong> of journey time.</li>
            <li><strong className="text-emerald-400">Correct answers REDUCE</strong> remaining journey time.</li>
            <li><strong className="text-rose-400">Incorrect answers INCREASE</strong> remaining journey time.</li>
            <li>The team with the <strong className="text-amber-400">LOWEST remaining journey time</strong> at the end wins!</li>
          </ul>
        </div>

        {/* Hints Rules Card */}
        <div className="bg-[#0c1426] border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase font-mono">
            <Lightbulb className="w-4 h-4" />
            <span>2. Hint System</span>
          </div>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed">
            <li>Every team receives <strong className="text-amber-300">3 standard hints</strong> for the entire odyssey.</li>
            <li>Island-specific pre-round GK rewards (e.g. Athena's Scroll) are <strong className="text-emerald-300">separate</strong> from standard hints.</li>
            <li>A confirmation dialog appears before consuming any hint.</li>
          </ul>
        </div>

        {/* Island Progression Card */}
        <div className="bg-[#0c1426] border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase font-mono">
            <Anchor className="w-4 h-4" />
            <span>3. Island Progression</span>
          </div>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed">
            <li>The 4 islands must be completed in order: 🌸 Lotus ➔ 👁 Cyclop ➔ 🎵 Sirens ➔ 🧙 Witch.</li>
            <li>The next island remains <strong className="text-amber-300">LOCKED</strong> until the team completes the required previous stage.</li>
            <li><strong className="text-slate-200">Island 2 (Cyclop's)</strong> requires strictly sequential question solving.</li>
          </ul>
        </div>

        {/* Tiebreaker & Winner Rules Card */}
        <div className="bg-[#0c1426] border border-slate-800 p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase font-mono">
            <Trophy className="w-4 h-4" />
            <span>4. Winner & Tie-Breakers</span>
          </div>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed">
            <li><strong className="text-amber-400">Primary Winner Criteria:</strong> Lowest remaining journey duration.</li>
            <li><strong className="text-slate-200">Tie Breaker 1:</strong> Fastest total completion time.</li>
            <li><strong className="text-slate-200">Tie Breaker 2:</strong> Fewest standard hints used.</li>
          </ul>
        </div>
      </div>

      {/* Island Scoring Table Summary */}
      <div className="bg-[#0c1426] border border-slate-800 p-6 rounded-2xl">
        <h3 className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest mb-4">
          ISLAND SPECIFIC SCORING & REWARDS TABLE
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080d19] text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Island</th>
                <th className="py-3 px-4">Pre-Round GK Reward</th>
                <th className="py-3 px-4 text-emerald-400">Correct Answer</th>
                <th className="py-3 px-4 text-rose-400">Incorrect Answer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <tr>
                <td className="py-3 px-4 font-bold text-slate-100">🌸 1. Lotus Island</td>
                <td className="py-3 px-4 text-slate-300">Athena's Scroll (+1 Free Hint)</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">-0.5 Year</td>
                <td className="py-3 px-4 text-rose-400 font-bold">+2.0 Years</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-100">👁 2. Cyclop's Island</td>
                <td className="py-3 px-4 text-slate-300">Cyclops Eye (-1 MCQ Option)</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">-1.0 Year</td>
                <td className="py-3 px-4 text-rose-400 font-bold">+1.5 Years</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-100">🎵 3. Sirens Island</td>
                <td className="py-3 px-4 text-slate-300">Hermes' Sandals (-2 Yrs / Trap +3 Yrs)</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">-1.5 Years</td>
                <td className="py-3 px-4 text-rose-400 font-bold">+1.0 Year</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-slate-100">🧙 4. Witch's Island</td>
                <td className="py-3 px-4 text-slate-300">The Blessing (-3 Yrs OR Sit-Out Bypass)</td>
                <td className="py-3 px-4 text-emerald-400 font-bold">-2.0 Years</td>
                <td className="py-3 px-4 text-rose-400 font-bold">+0.5 Year + Member Sit-Out</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

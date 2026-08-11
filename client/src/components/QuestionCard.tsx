import React, { useState } from 'react';
import { CheckCircle2, XCircle, Eye, Lightbulb, Sparkles, Send } from 'lucide-react';

interface QuestionCardProps {
  question: any;
  islandId: number;
  questionIndex: number;
  totalQuestions: number;
  onSubmitAnswer: (questionId: string, answer: string) => Promise<void>;
  onUseHint: (questionId: string, isLotusFreeHint?: boolean) => void;
  team: any;
  eliminatedOptions?: string[]; // For Cyclops Eye reward
  onEliminateOption?: (questionId: string) => void;
  satOutMember?: string | null;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  islandId,
  questionIndex,
  totalQuestions,
  onSubmitAnswer,
  onUseHint,
  team,
  eliminatedOptions = [],
  onEliminateOption,
  satOutMember
}) => {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const isSubmitted = question.is_submitted;
  const isCorrect = question.is_correct;
  const userAnswer = question.user_answer;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ansToSubmit = question.type === 'mcq' ? selectedOption : textAnswer;
    if (!ansToSubmit.trim()) return;

    setSubmitting(true);
    try {
      await onSubmitAnswer(question.id, ansToSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  const hasLotusFreeHint = islandId === 1 && team?.lotus_reward_earned && !team?.lotus_reward_used;
  const hasCyclopRewardAvailable = islandId === 2 && question.type === 'mcq' && team?.cyclop_reward_earned && !team?.cyclop_reward_used;

  return (
    <div className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/30 rounded-2xl p-5 md:p-7 shadow-xl transition-all relative overflow-hidden">
      {/* Top Header Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
            QUESTION {questionIndex + 1} OF {totalQuestions}
          </span>
          <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-1 rounded uppercase">
            {question.type === 'mcq' ? 'Multiple Choice' : 'Direct Answer'}
          </span>
        </div>

        {/* Status indicator */}
        {isSubmitted && (
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            isCorrect ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
          }`}>
            {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{isCorrect ? 'Correct Answer' : 'Incorrect Answer'}</span>
          </div>
        )}
      </div>

      {/* Sit-out notice for Witch's Island if active */}
      {satOutMember && (
        <div className="mb-4 bg-purple-950/40 border border-purple-500/40 p-3 rounded-xl flex items-center justify-between text-xs text-purple-300">
          <div className="flex items-center gap-2">
            <span className="text-base">🧙</span>
            <span>Witch's Transformation: <strong>{satOutMember}</strong> is sitting out for this question!</span>
          </div>
        </div>
      )}

      {/* Question Text */}
      <h3 className="text-base md:text-lg font-medium text-slate-100 mb-6 leading-relaxed">
        {question.question_text}
      </h3>

      {/* MCQ Options */}
      {question.type === 'mcq' && question.options && (
        <div className="space-y-3 mb-6">
          {question.options.map((optString: string) => {
            const letter = optString.charAt(0); // e.g. 'A'
            const isEliminated = eliminatedOptions.includes(letter);
            const isSelected = selectedOption === letter;
            const isSubmittedUserChoice = isSubmitted && userAnswer === letter;

            return (
              <button
                key={optString}
                disabled={isSubmitted || isEliminated}
                onClick={() => setSelectedOption(letter)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                  isEliminated
                    ? 'bg-slate-950/50 border-slate-900 text-slate-600 line-through cursor-not-allowed opacity-50'
                    : isSubmitted
                      ? isSubmittedUserChoice
                        ? isCorrect 
                          ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200 font-semibold'
                          : 'bg-rose-950/40 border-rose-500 text-rose-200 font-semibold'
                        : 'bg-slate-900/40 border-slate-800 text-slate-500'
                      : isSelected
                        ? 'bg-amber-500/15 border-amber-400 text-amber-200 ring-1 ring-amber-400/50 font-medium'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold ${
                    isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {letter}
                  </span>
                  <span className="text-sm">{optString.substring(3) || optString}</span>
                </div>
                {isEliminated && (
                  <span className="text-xs text-rose-400 font-mono italic">Cyclops Eye Eliminated</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Non-MCQ Input */}
      {question.type === 'non-mcq' && (
        <div className="mb-6">
          <label className="block text-xs font-mono text-slate-400 mb-2 uppercase">Your Technical Answer:</label>
          <input
            type="text"
            disabled={isSubmitted}
            value={isSubmitted ? (userAnswer || '') : textAnswer}
            onChange={(e) => setTextAnswer(e.target.value)}
            placeholder="Type exact answer here..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 outline-none transition-colors font-mono text-sm disabled:opacity-75"
          />
        </div>
      )}

      {/* Action Bar (Submit & Hints) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
        {/* Hint & Reward Special Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {hasLotusFreeHint && !isSubmitted && (
            <button
              onClick={() => onUseHint(question.id, true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Athena's Scroll Free Hint</span>
            </button>
          )}

          {hasCyclopRewardAvailable && !isSubmitted && onEliminateOption && (
            <button
              onClick={() => onEliminateOption(question.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Use Cyclops Eye (-1 Option)</span>
            </button>
          )}

          {!isSubmitted && (
            <button
              onClick={() => onUseHint(question.id, false)}
              disabled={team?.hints_remaining <= 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 disabled:opacity-40 transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>Use 1 Standard Hint ({team?.hints_remaining} left)</span>
            </button>
          )}
        </div>

        {/* Submit Button */}
        {!isSubmitted ? (
          <button
            onClick={handleFormSubmit}
            disabled={submitting || (question.type === 'mcq' ? !selectedOption : !textAnswer.trim())}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Submitting...' : 'Submit Answer'}</span>
          </button>
        ) : (
          <div className="text-xs text-slate-400 font-mono">
            Status: Answer Locked
          </div>
        )}
      </div>

      {/* Revealed Explanation after submission */}
      {isSubmitted && question.explanation && (
        <div className="mt-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs text-slate-300">
          <span className="font-semibold text-amber-400 block mb-1">Explanation:</span>
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
  );
};

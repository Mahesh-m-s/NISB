import React, { useState, useEffect } from 'react';
import { fetchJson } from '../services/api';
import { QuestionCard } from '../components/QuestionCard';
import { PreRoundCard } from '../components/PreRoundCard';
import { HintModal } from '../components/HintModal';
import { ResultModal } from '../components/ResultModal';
import { WitchSitOutModal } from '../components/WitchSitOutModal';
import { ProgressTracker, ISLAND_NAMES } from '../components/ProgressTracker';
import { Trophy, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface IslandViewProps {
  islandId: number;
  team: any;
  onUpdateTeam: (updatedTeam: any) => void;
  onNavigateToIsland: (islandId: number) => void;
}

export const IslandView: React.FC<IslandViewProps> = ({
  islandId,
  team,
  onUpdateTeam,
  onNavigateToIsland
}) => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('');

  // Modals
  const [activeHintQuestionId, setActiveHintQuestionId] = useState<string | null>(null);
  const [isLotusFreeHint, setIsLotusFreeHint] = useState<boolean>(false);
  const [resultModalData, setResultModalData] = useState<any>(null);
  const [showWitchSitOutModal, setShowWitchSitOutModal] = useState<boolean>(false);
  const [pendingWitchQuestionId, setPendingWitchQuestionId] = useState<string>('');

  // Cyclops Eye eliminated options tracking
  const [eliminatedOptionsMap, setEliminatedOptionsMap] = useState<Record<string, string[]>>({});

  const islandInfo = ISLAND_NAMES.find(i => i.id === islandId) || ISLAND_NAMES[0];
  const themeClass = islandId === 1 ? 'theme-lotus' : islandId === 2 ? 'theme-cyclop' : islandId === 3 ? 'theme-sirens' : 'theme-witch';

  const fetchQuestions = async () => {
    try {
      const data = await fetchJson(`/api/questions/island/${islandId}?teamId=${team.id}`);
      // Filter out pre-round question from main questions list
      const mainQuestions = data.filter((q: any) => !q.is_preround);
      setQuestions(mainQuestions);

      if (mainQuestions.length > 0 && !selectedQuestionId) {
        setSelectedQuestionId(mainQuestions[0].id);
      }
    } catch (err) {
      console.error('Failed to load island questions', err);
    }
  };

  useEffect(() => {
    setSelectedQuestionId('');
    fetchQuestions();
  }, [islandId, team.id]);

  // Pre-round submission handler
  const handlePreRoundSubmit = async (iId: number, selectedOption: string) => {
    const res = await fetchJson('/api/preround/submit', {
      method: 'POST',
      body: JSON.stringify({ teamId: team.id, islandId: iId, selectedOption })
    });

    // Refresh team profile to sync journey time and rewards
    const updatedTeam = await fetchJson(`/api/teams/${team.id}`);
    onUpdateTeam(updatedTeam);

    return res;
  };

  // Witch Blessing Choice Handler
  const handleWitchChoice = async (choice: 'bypass' | 'time') => {
    await fetchJson('/api/preround/witch-choice', {
      method: 'POST',
      body: JSON.stringify({ teamId: team.id, choice })
    });
    const updatedTeam = await fetchJson(`/api/teams/${team.id}`);
    onUpdateTeam(updatedTeam);
  };

  // Answer Submission Handler
  const handleSubmitAnswer = async (questionId: string, userAnswer: string) => {
    const res = await fetchJson('/api/questions/submit', {
      method: 'POST',
      body: JSON.stringify({ teamId: team.id, questionId, userAnswer })
    });

    // Fetch updated team profile
    const updatedTeam = await fetchJson(`/api/teams/${team.id}`);
    onUpdateTeam(updatedTeam);

    // Open Result Modal
    setResultModalData({
      isCorrect: res.isCorrect,
      timeBefore: res.timeBefore,
      timeAfter: res.timeAfter,
      timeDelta: res.timeDelta,
      explanation: res.explanation,
      islandComplete: res.islandComplete,
      nextUnlocked: res.nextUnlocked
    });

    // Trigger confetti if island completed!
    if (res.islandComplete) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    // Witch Island Incorrect Answer Sit-Out Trigger
    if (islandId === 4 && !res.isCorrect) {
      // Check if team used bypass blessing choice
      if (updatedTeam.witch_reward_choice !== 'bypass') {
        setPendingWitchQuestionId(questionId);
        setShowWitchSitOutModal(true);
      }
    }

    // Re-fetch questions to update submission states
    fetchQuestions();
  };

  // Hint confirmation trigger
  const handleTriggerHintModal = (questionId: string, isLotusFree: boolean = false) => {
    setActiveHintQuestionId(questionId);
    setIsLotusFreeHint(isLotusFree);
  };

  // Confirm Hint Execution
  const handleConfirmUseHint = async () => {
    if (!activeHintQuestionId) return;

    try {
      const res = await fetchJson('/api/hints/use', {
        method: 'POST',
        body: JSON.stringify({
          teamId: team.id,
          questionId: activeHintQuestionId,
          isLotusFreeHint
        })
      });

      // Update question list hint
      setQuestions(prev => prev.map(q => {
        if (q.id === activeHintQuestionId) {
          return { ...q, hint: res.hintText };
        }
        return q;
      }));

      // Update team profile for hint counts
      const updatedTeam = await fetchJson(`/api/teams/${team.id}`);
      onUpdateTeam(updatedTeam);
    } catch (err: any) {
      alert(err.message || 'Failed to use hint');
    }
  };

  // Cyclops Eye Option Elimination
  const handleEliminateOption = (questionId: string) => {
    const q = questions.find(item => item.id === questionId);
    if (!q || !q.options) return;

    // Pick 1 incorrect option randomly
    const options = q.options.map((opt: string) => opt.charAt(0));
    // Sample wrong options excluding correct one if available (or pick first non-matching)
    const possibleWrong = options.slice(1); // pick second option as eliminated
    const eliminated = [possibleWrong[0] || 'A'];

    setEliminatedOptionsMap(prev => ({
      ...prev,
      [questionId]: eliminated
    }));

    // Mark cyclop reward as used
    fetchJson('/api/admin/adjust-time', { method: 'POST', body: JSON.stringify({ teamId: team.id, newTime: team.journey_time }) })
      .then(async () => {
        const updatedTeam = await fetchJson(`/api/teams/${team.id}`);
        onUpdateTeam({ ...updatedTeam, cyclop_reward_used: 1 });
      });
  };

  // Witch Sit-Out Member Selection
  const handleSelectSitOutMember = async (memberName: string) => {
    await fetchJson('/api/witch/select-sit-out', {
      method: 'POST',
      body: JSON.stringify({ teamId: team.id, memberName, questionId: pendingWitchQuestionId })
    });
    setShowWitchSitOutModal(false);
    const updatedTeam = await fetchJson(`/api/teams/${team.id}`);
    onUpdateTeam(updatedTeam);
  };

  // Check if Island 2 (Cyclop's) sequential locking applies
  const isQuestionLocked = (index: number) => {
    if (islandId !== 2) return false; // Only Cyclop's Island is strictly sequential
    if (index === 0) return false;
    // Previous question must be submitted
    const prevQ = questions[index - 1];
    return !prevQ?.is_submitted;
  };

  // Calculate island completion status
  const completedQuestionsCount = questions.filter(q => q.is_submitted).length;
  const isIslandCompleted = questions.length > 0 && completedQuestionsCount >= questions.length;
  const currentQObj = questions.find(q => q.id === selectedQuestionId) || questions[0];

  return (
    <div className={`min-h-screen py-8 px-4 md:px-8 transition-colors ${themeClass}`}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Island Header Banner */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{islandInfo.icon}</span>
                <div>
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30">
                    STAGE {islandId} OF 4
                  </span>
                  <h1 className="text-2xl md:text-4xl font-black text-slate-100 uppercase tracking-tight mt-1">
                    {islandInfo.name}
                  </h1>
                </div>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-1">Theme: {islandInfo.theme}</p>
            </div>

            {/* Prominent Journey Time Banner */}
            <div className="bg-[#0a1122] border-2 border-amber-500/40 p-4 rounded-2xl text-center shadow-xl min-w-[220px]">
              <p className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-widest">
                TEAM {team.name}
              </p>
              <p className="text-3xl md:text-4xl font-black gold-gradient-text font-mono my-0.5">
                {team.journey_time} YRS
              </p>
              <p className="text-[10px] font-mono text-slate-300">
                Remaining Journey Time
              </p>
            </div>
          </div>
        </div>

        {/* Pre-Round GK Challenge Card */}
        <PreRoundCard
          islandId={islandId}
          islandName={islandInfo.name}
          onPreRoundSubmitted={handlePreRoundSubmit}
          onWitchChoiceSelected={handleWitchChoice}
          team={team}
        />

        {/* Main Island Questions Interface */}
        {isIslandCompleted ? (
          /* Island Summary Card when all questions done */
          <div className="bg-slate-900/95 border-2 border-emerald-500/50 rounded-3xl p-8 shadow-2xl text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <div>
              <h2 className="text-3xl font-black text-emerald-400 uppercase tracking-wider">
                {islandInfo.name} COMPLETE ✓
              </h2>
              <p className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-widest">
                STAGE CLEARANCE VERIFIED
              </p>
            </div>

            <div className="max-w-md mx-auto bg-slate-950/80 border border-slate-800 p-4 rounded-2xl grid grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 block">QUESTIONS COMPLETED</span>
                <span className="text-lg font-bold text-slate-100">{completedQuestionsCount} / {questions.length}</span>
              </div>
              <div>
                <span className="text-slate-400 block">CURRENT JOURNEY TIME</span>
                <span className="text-lg font-bold text-amber-400">{team.journey_time} Years</span>
              </div>
            </div>

            <div className="pt-4 flex justify-center">
              {islandId < 4 ? (
                <button
                  onClick={() => onNavigateToIsland(islandId + 1)}
                  className="flex items-center gap-3 px-8 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-xl shadow-amber-500/20 uppercase tracking-wider transition-all"
                >
                  <span>Continue to {ISLAND_NAMES[islandId]?.name}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => onNavigateToIsland(5)} // Return to Ithaca
                  className="flex items-center gap-3 px-8 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-500 to-yellow-300 hover:from-amber-400 hover:to-yellow-200 text-slate-950 shadow-xl shadow-amber-500/30 uppercase tracking-wider transition-all"
                >
                  <span>Return to Ithaca (Final Victory)</span>
                  <Trophy className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Active Question Workspace */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Question Selector Sidebar */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                  QUESTIONS LIST
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {islandId === 2 ? 'Sequential' : 'Free Order'}
                </span>
              </div>

              <div className="space-y-2">
                {questions.map((q, idx) => {
                  const locked = isQuestionLocked(idx);
                  const isSelected = q.id === (currentQObj?.id);
                  const isDone = q.is_submitted;

                  return (
                    <button
                      key={q.id}
                      disabled={locked}
                      onClick={() => setSelectedQuestionId(q.id)}
                      className={`w-full p-3 rounded-xl text-left border transition-all text-xs font-semibold flex items-center justify-between ${
                        locked
                          ? 'bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                          : isSelected
                            ? 'bg-amber-500/15 border-amber-400 text-amber-200 ring-1 ring-amber-400/50'
                            : isDone
                              ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-amber-400">Q{idx + 1}</span>
                        <span className="truncate max-w-[120px]">{q.type === 'mcq' ? 'MCQ' : 'Non-MCQ'}</span>
                      </div>
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : locked ? (
                        <Lock className="w-3 h-3 text-slate-600" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Display Card */}
            <div className="lg:col-span-3">
              {currentQObj ? (
                <QuestionCard
                  question={currentQObj}
                  islandId={islandId}
                  questionIndex={questions.findIndex(q => q.id === currentQObj.id)}
                  totalQuestions={questions.length}
                  onSubmitAnswer={handleSubmitAnswer}
                  onUseHint={handleTriggerHintModal}
                  team={team}
                  eliminatedOptions={eliminatedOptionsMap[currentQObj.id] || []}
                  onEliminateOption={handleEliminateOption}
                  satOutMember={team.sat_out_for_question === currentQObj.id ? team.sat_out_member : null}
                />
              ) : (
                <div className="p-8 text-center text-slate-400 font-mono">Loading questions...</div>
              )}
            </div>
          </div>
        )}

        {/* Progress Tracker Bar */}
        <ProgressTracker
          currentIsland={islandId}
          islandsUnlocked={team.islands_unlocked}
          isCompleted={team.is_completed}
          onSelectIsland={onNavigateToIsland}
        />
      </div>

      {/* Modals */}
      <HintModal
        isOpen={!!activeHintQuestionId}
        onClose={() => setActiveHintQuestionId(null)}
        onConfirm={handleConfirmUseHint}
        isLotusFreeHint={isLotusFreeHint}
        hintsRemaining={team.hints_remaining}
      />

      <ResultModal
        isOpen={!!resultModalData}
        onClose={() => setResultModalData(null)}
        resultData={resultModalData}
        islandName={islandInfo.name}
      />

      <WitchSitOutModal
        isOpen={showWitchSitOutModal}
        members={team.members || []}
        onSelectMember={handleSelectSitOutMember}
        questionId={pendingWitchQuestionId}
        hasBypassBlessing={team.witch_reward_earned && team.witch_reward_choice === 'bypass'}
        onUseBypassBlessing={async () => {
          await handleSelectSitOutMember('BYPASSED_BY_BLESSING');
        }}
      />
    </div>
  );
};

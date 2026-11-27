import { useState, useEffect, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Loader2,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Send,
  PhoneCall,
  ClipboardCheck,
} from 'lucide-react';
import { SCENARIOS, type ScenarioChoice, type SafetyRating } from '../data/scenarios';
import {
  createInitialScenarioSession,
  applyClueInspection,
  applyScenarioChoice,
  applyCustomAiAction,
  computeOverallReadiness,
  type ScenarioSessionState,
  type CustomAiEvaluationResult,
} from '../utils/kioskLogic';

interface AiDebriefData {
  headline: string;
  strengthObserved: string;
  keyBlindSpot: string;
  actionableHabit: string;
}

interface ScenarioSimulatorProps {
  onOpenEmergency: () => void;
  onOpenTakeawayQr: () => void;
  onGoToImpactQuiz: () => void;
  onScenarioCompleted: (scenarioId: string) => void;
  completedScenarioIds: string[];
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function ratingMeta(rating: SafetyRating): { label: string; textClass: string; bgClass: string; borderClass: string } {
  if (rating === 'strong') {
    return {
      label: 'Strong Protective Move',
      textClass: 'text-teal-900',
      bgClass: 'bg-teal-50/85',
      borderClass: 'border-teal-200',
    };
  }
  if (rating === 'risky') {
    return {
      label: 'Risky Turn — Worth Rethinking',
      textClass: 'text-rose-900',
      bgClass: 'bg-rose-50/90',
      borderClass: 'border-rose-200',
    };
  }
  return {
    label: 'Cautious — Room to Strengthen',
    textClass: 'text-amber-900',
    bgClass: 'bg-amber-50/85',
    borderClass: 'border-amber-200',
  };
}

function readinessEncouragement(score: number): string {
  if (score >= 85) return 'Calm, protective instincts';
  if (score >= 60) return 'Building steady awareness';
  return 'Explore clues & test choices';
}

export function ScenarioSimulator({
  onOpenEmergency,
  onOpenTakeawayQr,
  onGoToImpactQuiz,
  onScenarioCompleted,
  completedScenarioIds,
}: ScenarioSimulatorProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === selectedScenarioId) ?? SCENARIOS[0];

  const [session, setSession] = useState<ScenarioSessionState>(() =>
    createInitialScenarioSession(SCENARIOS[0])
  );
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const [customAction, setCustomAction] = useState<string>('');
  const [customError, setCustomError] = useState<string | null>(null);
  const [isEvaluatingCustom, setIsEvaluatingCustom] = useState<boolean>(false);

  const [aiDebrief, setAiDebrief] = useState<AiDebriefData | null>(null);
  const [debriefLoading, setDebriefLoading] = useState<boolean>(false);
  const [debriefError, setDebriefError] = useState<string | null>(null);

  const currentNode = scenario.nodes[session.currentNodeId];
  const overallReadiness = computeOverallReadiness(session.scores);
  const stepProgressPct = Math.round((currentNode.stepNumber / currentNode.totalSteps) * 100);

  useEffect(() => {
    setImgFailed(false);
  }, [scenario.id]);

  useEffect(() => {
    if (!session.completed || session.decisions.length === 0) {
      return;
    }
    onScenarioCompleted(scenario.id);

    let cancelled = false;
    setDebriefLoading(true);
    setDebriefError(null);
    setAiDebrief(null);

    fetch('/api/scenario/debrief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenarioTitle: scenario.title,
        decisions: session.decisions,
        scores: session.scores,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not generate AI debrief.');
        }
        return data as AiDebriefData;
      })
      .then((data) => {
        if (!cancelled) {
          setAiDebrief(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDebriefError(err instanceof Error ? err.message : 'Unable to load AI debrief.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDebriefLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session.completed, scenario.id]);

  function handleSelectScenario(nextId: string) {
    const nextScenario = SCENARIOS.find((s) => s.id === nextId);
    if (!nextScenario) return;
    setSelectedScenarioId(nextId);
    setSession(createInitialScenarioSession(nextScenario));
    setCustomAction('');
    setCustomError(null);
    setAiDebrief(null);
    setDebriefError(null);
  }

  function handleRestart() {
    setSession(createInitialScenarioSession(scenario));
    setCustomAction('');
    setCustomError(null);
    setAiDebrief(null);
    setDebriefError(null);
  }

  function handleInspectClue(clueId: string) {
    setSession((prev) => applyClueInspection(prev, clueId));
  }

  function handleChoose(choice: ScenarioChoice) {
    setCustomError(null);
    setSession((prev) => applyScenarioChoice(prev, scenario, choice));
  }

  async function handleSubmitCustomAction(e: FormEvent) {
    e.preventDefault();
    const trimmed = customAction.trim();
    if (trimmed.length < 4) {
      setCustomError('Share what you would say or do in at least a few words.');
      return;
    }

    setIsEvaluatingCustom(true);
    setCustomError(null);

    try {
      const res = await fetch('/api/scenario/evaluate-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioTitle: scenario.title,
          sceneContext: currentNode.narrative,
          studentAction: trimmed,
          redFlags: currentNode.clues.map((c) => `${c.label}: ${c.detail}`),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not evaluate custom action right now.');
      }
      const evaluation = data as CustomAiEvaluationResult;
      setSession((prev) => applyCustomAiAction(prev, scenario, trimmed, evaluation));
      setCustomAction('');
    } catch (err) {
      setCustomError(
        err instanceof Error
          ? err.message
          : 'AI evaluation failed. Please select one of the guided responses above.'
      );
    } finally {
      setIsEvaluatingCustom(false);
    }
  }

  return (
    <section aria-labelledby="simulator-heading" className="space-y-5">
      {/* Welcoming Kiosk Intro + Tactile Scenario Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-medium text-teal-800">
            Safe Space to Practice · Private &amp; Anonymous · No Login Needed
          </p>
          <h1
            id="simulator-heading"
            className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-stone-900 leading-tight [text-wrap:balance]"
          >
            What would you do in the moment?
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            Walk through real campus moments, spot subtle warning signs, and test what you would
            actually say with private AI feedback.
          </p>
        </div>

        {/* Functional Segmented Scenario Switcher */}
        <div
          role="tablist"
          aria-label="Choose a safety scenario"
          className="flex items-center gap-1 p-1.5 bg-stone-200/65 rounded-xl self-start lg:self-end overflow-x-auto max-w-full"
        >
          {SCENARIOS.map((item) => {
            const isActive = item.id === scenario.id;
            const isDone = completedScenarioIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectScenario(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-stone-950 shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-white/50'
                }`}
              >
                <span>{item.shortTitle}</span>
                {isDone && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-label="Completed" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Educational Simulation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Visual Stage */}
        <div className="lg:col-span-7 kiosk-surface rounded-2xl overflow-hidden">
          {/* Editorial Scene Frame */}
          <div className="relative aspect-[16/10] sm:aspect-[16/8.4] bg-stone-900 overflow-hidden">
            {!imgFailed ? (
              <img
                src={scenario.imageUrl}
                alt={scenario.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-stone-800 via-teal-950 to-stone-900 flex flex-col items-center justify-center p-6 text-center">
                <ShieldAlert className="w-10 h-10 text-teal-300 mb-2" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-white">{scenario.title}</p>
                <p className="text-xs text-stone-300 mt-1">{scenario.setting}</p>
              </div>
            )}

            {/* Measured contrast scrim at bottom */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/95 via-stone-950/60 to-transparent pt-10 pb-3.5 px-4 sm:px-5 flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs text-stone-200 font-medium truncate">
                  {scenario.setting} <span aria-hidden="true">·</span> {scenario.focusArea}
                </p>
                <h2 className="font-display text-lg sm:text-2xl font-semibold text-white mt-0.5 leading-tight">
                  {scenario.title}
                </h2>
              </div>
              <div className="font-mono text-[11px] sm:text-xs text-stone-100 tabular-nums bg-stone-950/70 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-white/15 whitespace-nowrap shrink-0">
                Step {currentNode.stepNumber} of {currentNode.totalSteps} · {currentNode.timeStamp}
              </div>
            </div>
          </div>

          {/* Smooth Step Momentum Track */}
          <div className="h-1 bg-stone-100 w-full">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${stepProgressPct}%` }}
            />
          </div>

          {/* Scene Narrative & Clues */}
          <div key={currentNode.id} className="p-5 sm:p-6 space-y-4 animate-kiosk-enter">
            {/* Consequence Feedback from Previous Choice */}
            {session.lastOutcome && (
              <div
                aria-live="polite"
                className={`p-4 rounded-xl border ${ratingMeta(session.lastOutcome.rating).bgClass} ${ratingMeta(session.lastOutcome.rating).borderClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className={`text-xs font-semibold ${ratingMeta(session.lastOutcome.rating).textClass}`}>
                    {ratingMeta(session.lastOutcome.rating).label}
                    {session.lastOutcome.isCustomAiAction ? ' · AI Action Evaluation' : ''}
                  </span>
                </div>
                <p className="text-sm text-stone-900 leading-relaxed">{session.lastOutcome.narrative}</p>
                <p className="text-xs text-stone-700 mt-2.5 pt-2.5 border-t border-black/10 leading-relaxed">
                  <strong className="font-semibold text-stone-900">Why this matters: </strong>
                  {session.lastOutcome.coachingNote}
                </p>
                {session.lastOutcome.recommendedNextStep && (
                  <p className="text-xs text-teal-900 mt-1.5 font-medium">
                    Next step: {session.lastOutcome.recommendedNextStep}
                  </p>
                )}
              </div>
            )}

            {/* Current Scene Beat */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  {currentNode.stageTitle}
                </h3>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-950 py-1.5 px-2.5 rounded-lg hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Restart</span>
                </button>
              </div>
              <p className="text-[15px] text-stone-700 leading-relaxed">{currentNode.narrative}</p>
            </div>

            {/* Interactive Environmental Clue Inspector */}
            {!session.completed && currentNode.clues.length > 0 && (
              <div className="pt-4 border-t border-stone-200/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-stone-800">
                    Scan the Scene for Signals ({session.inspectedClueIds.filter((id) => currentNode.clues.some((c) => c.id === id)).length}/{currentNode.clues.length} inspected)
                  </h4>
                  <span className="text-xs text-stone-500">Tap a cue to look closer</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {currentNode.clues.map((clue) => {
                    const inspected = session.inspectedClueIds.includes(clue.id);
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        onClick={() => handleInspectClue(clue.id)}
                        aria-expanded={inspected}
                        className={`text-left p-3.5 rounded-xl border transition-all duration-150 cursor-pointer ${
                          inspected
                            ? clue.signalType === 'warning'
                              ? 'bg-amber-50/80 border-amber-300'
                              : 'bg-teal-50/75 border-teal-200'
                            : 'bg-[#FBFBF9] border-stone-200 hover:border-teal-500/60 hover:bg-white hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900">
                          {clue.signalType === 'warning' && inspected ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                          )}
                          <span>{clue.label}</span>
                        </div>
                        {inspected ? (
                          <p className="text-xs text-stone-700 mt-1.5 leading-relaxed">{clue.detail}</p>
                        ) : (
                          <p className="text-xs text-stone-500 mt-1">Inspect signal</p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Terminal Takeaway + Personalized AI Debrief */}
            {session.completed && (
              <div className="pt-4 border-t border-stone-200/80 space-y-4">
                <div className="p-4 rounded-xl bg-[#FBFBF9] border border-stone-200 space-y-1.5">
                  <p className="text-xs font-semibold text-teal-800">Key Takeaway</p>
                  <p className="text-sm text-stone-800 leading-relaxed">{currentNode.summaryTakeaway}</p>
                </div>

                {/* Live Gemini AI Debrief Panel */}
                <div className="p-4 rounded-xl bg-teal-50/35 border border-teal-200/80 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-900">
                      <Sparkles className="w-4 h-4 text-teal-700" aria-hidden="true" />
                      <span>Personal AI Debrief</span>
                    </div>
                    <span className="text-xs text-stone-600 font-mono tabular-nums">
                      Overall Readiness: {overallReadiness}%
                    </span>
                  </div>

                  {debriefLoading && (
                    <p className="inline-flex items-center gap-2 text-sm text-stone-600">
                      <Loader2 className="w-4 h-4 text-teal-700 animate-spin shrink-0" aria-hidden="true" />
                      <span>Reviewing your decision path with AI educator...</span>
                    </p>
                  )}

                  {debriefError && !debriefLoading && (
                    <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      {debriefError}
                    </p>
                  )}

                  {aiDebrief && !debriefLoading && (
                    <div className="space-y-2.5 text-sm">
                      <p className="font-display font-semibold text-stone-900">{aiDebrief.headline}</p>
                      <p className="text-stone-700 leading-relaxed">
                        <strong className="text-stone-900 font-medium">What worked well: </strong>
                        {aiDebrief.strengthObserved}
                      </p>
                      <p className="text-stone-700 leading-relaxed">
                        <strong className="text-stone-900 font-medium">Watch next time: </strong>
                        {aiDebrief.keyBlindSpot}
                      </p>
                      <p className="text-teal-950 bg-white border border-teal-200 rounded-lg p-3 text-xs font-medium">
                        Real-world habit: {aiDebrief.actionableHabit}
                      </p>
                    </div>
                  )}
                </div>

                {/* Next Action Strip */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onOpenTakeawayQr}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl shadow-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                    <span>Save Discreet QR Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={onGoToImpactQuiz}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-stone-900 bg-white border border-stone-300 hover:bg-stone-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    <span>Measure Your Gain (Post-Quiz)</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenEmergency}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>Emergency Steps</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Zone: Friendly Decision Deck + Custom AI Box + Readiness Readout */}
        <div className="lg:col-span-5 space-y-5">
          {/* Interactive Choices Card */}
          <div className="kiosk-surface rounded-2xl p-5 sm:p-6 space-y-4">
            {!session.completed ? (
              <>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold text-stone-900">
                    Choose Your Response
                  </h3>
                  <p className="text-xs text-stone-600">
                    Tap the move that feels most realistic—or write your own words below for AI feedback.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {currentNode.choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleChoose(choice)}
                      className="w-full text-left p-3.5 rounded-xl border border-stone-200/90 bg-[#FBFBF9] hover:border-teal-600 hover:bg-teal-50/55 hover:-translate-y-0.5 transition-all duration-150 group cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="w-7 h-7 rounded-lg bg-white border border-stone-200 group-hover:border-teal-600 group-hover:bg-teal-700 group-hover:text-white text-stone-700 font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                        >
                          {OPTION_LETTERS[idx] ?? idx + 1}
                        </span>
                        <div className="flex-1 min-w-0 space-y-1">
                          <span className="block text-xs font-mono text-stone-500">
                            Option {idx + 1} · {choice.rationaleHint}
                          </span>
                          <p className="text-sm font-medium text-stone-900 leading-snug">
                            {choice.label}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-stone-400 group-hover:text-teal-700 shrink-0 mt-1.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Custom "What Would You Actually Say?" AI Input */}
                <form
                  onSubmit={handleSubmitCustomAction}
                  className="pt-4 border-t border-stone-200/80 space-y-2.5"
                >
                  <label
                    htmlFor="custom-action-input"
                    className="flex items-center gap-1.5 text-xs font-semibold text-stone-800"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Or test your own response with AI</span>
                  </label>
                  <textarea
                    id="custom-action-input"
                    rows={2}
                    value={customAction}
                    onChange={(e) => setCustomAction(e.target.value)}
                    placeholder="Say it in your own words: e.g. I walk to the counter with Sam for sealed water and tell the host..."
                    className="w-full rounded-xl border border-stone-300 bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-teal-700 resize-none transition-colors"
                  />
                  {customError && (
                    <p role="alert" className="text-xs text-rose-700 font-medium">
                      {customError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isEvaluatingCustom}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-stone-900 hover:bg-teal-900 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                  >
                    {isEvaluatingCustom ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{isEvaluatingCustom ? 'Evaluating Response...' : 'Evaluate My Action'}</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-semibold text-stone-900">
                  Your Decision Trail
                </h3>
                <ol className="space-y-2.5">
                  {session.decisions.map((decision, idx) => (
                    <li
                      key={`${decision.nodeId}-${idx}`}
                      className="p-3.5 rounded-xl bg-[#FBFBF9] border border-stone-200 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-stone-800">
                          {idx + 1}. {decision.stepTitle}
                        </span>
                        <span className={`font-semibold ${ratingMeta(decision.rating).textClass}`}>
                          {decision.rating === 'strong'
                            ? 'Strong'
                            : decision.rating === 'risky'
                              ? 'High Risk'
                              : 'Cautious'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed">{decision.choiceLabel}</p>
                    </li>
                  ))}
                </ol>

                <div className="pt-2 flex flex-wrap gap-2">
                  {SCENARIOS.filter((s) => s.id !== scenario.id).map((nextScen) => (
                    <button
                      key={nextScen.id}
                      type="button"
                      onClick={() => handleSelectScenario(nextScen.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Try: {nextScen.shortTitle}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Warm Safety Readiness Profile */}
          <div className="kiosk-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Live Safety Readiness</h3>
                <p className="text-xs text-stone-500">{readinessEncouragement(overallReadiness)}</p>
              </div>
              <span className="font-mono text-sm font-semibold text-teal-800 tabular-nums">
                {overallReadiness} / 100
              </span>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Situational Awareness', value: session.scores.awareness },
                { label: 'Bystander Intervention', value: session.scores.intervention },
                { label: 'Medical Urgency', value: session.scores.urgency },
              ].map((metric) => (
                <div key={metric.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-700 font-medium">{metric.label}</span>
                    <span className="font-mono text-stone-900 tabular-nums">{metric.value}%</span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all duration-300"
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
              <span className="text-xs text-stone-600">Want these steps privately on your phone?</span>
              <button
                type="button"
                onClick={onOpenTakeawayQr}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Take Away QR</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  QrCode,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  QUIZ_QUESTIONS,
  SEED_PILOT_COHORT,
  type PilotSubmission,
} from '../data/education';
import {
  computePilotImpact,
  gradeQuiz,
  type QuizGradeResult,
} from '../utils/kioskLogic';

interface ImpactQuizViewProps {
  preResult: QuizGradeResult | null;
  postResult: QuizGradeResult | null;
  onSavePreResult: (result: QuizGradeResult) => void;
  onSavePostResult: (result: QuizGradeResult, confidentCallingHelp: boolean) => void;
  onResetQuizSession: () => void;
  onOpenTakeawayQr: () => void;
  userPilotSubmission: PilotSubmission | null;
}

type QuizPhase = 'pre' | 'post';

export function ImpactQuizView({
  preResult,
  postResult,
  onSavePreResult,
  onSavePostResult,
  onResetQuizSession,
  onOpenTakeawayQr,
  userPilotSubmission,
}: ImpactQuizViewProps) {
  const [phase, setPhase] = useState<QuizPhase>(preResult && !postResult ? 'post' : 'pre');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [confidentCalling, setConfidentCalling] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  const pilotImpact = computePilotImpact(SEED_PILOT_COHORT, userPilotSubmission);
  const activeResult = phase === 'pre' ? preResult : postResult;
  const answeredCount = Object.keys(answers).length;

  function handleSelectOption(questionId: string, optionIndex: number) {
    setValidationError(null);
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  function handleSubmitQuiz() {
    if (answeredCount < QUIZ_QUESTIONS.length) {
      setValidationError(
        `Please answer all ${QUIZ_QUESTIONS.length} questions before submitting (${answeredCount}/${QUIZ_QUESTIONS.length} completed).`
      );
      return;
    }

    const graded = gradeQuiz(QUIZ_QUESTIONS, answers);
    if (phase === 'pre') {
      onSavePreResult(graded);
    } else {
      onSavePostResult(graded, confidentCalling);
    }
    setAnswers({});
    setValidationError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSwitchPhase(next: QuizPhase) {
    setPhase(next);
    setAnswers({});
    setValidationError(null);
  }

  const personalGainPts =
    preResult && postResult ? postResult.scorePct - preResult.scorePct : null;

  return (
    <section aria-labelledby="impact-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-teal-800">
            Measurable Impact · Anonymous Classroom Pilot (n = {pilotImpact.participantCount} Students)
          </p>
          <h1
            id="impact-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]"
          >
            Pre / Post Knowledge Check &amp; Pilot Impact
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Test your baseline before exploring scenarios, then take the Post-Quiz to measure your
            knowledge lift and contribute anonymously to the campus pilot results.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTakeawayQr}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-teal-900 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-end cursor-pointer"
        >
          <QrCode className="w-4 h-4" aria-hidden="true" />
          <span>Take Away QR Card</span>
        </button>
      </div>

      {/* Full-Width 4-Column Pilot KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-1">
          <p className="text-xs text-slate-500">Pilot Participants</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            n = {pilotImpact.participantCount}
          </p>
          <p className="text-xs text-slate-600">
            {userPilotSubmission ? 'Includes your anonymous result' : 'Fall classmate cohort'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-1">
          <p className="text-xs text-slate-500">Mean Pre-Kiosk Score</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {pilotImpact.meanPrePct}%
          </p>
          <p className="text-xs text-slate-600">Before simulator &amp; lessons</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-1">
          <p className="text-xs text-slate-500">Mean Post-Kiosk Score</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-teal-800 tabular-nums">
            {pilotImpact.meanPostPct}%
          </p>
          <p className="text-xs font-medium text-teal-800 tabular-nums">
            +{pilotImpact.meanGainPts} percentage point lift
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-1">
          <p className="text-xs text-slate-500">Ready to Call 911 / Amnesty</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            {pilotImpact.confidentCallingPct}%
          </p>
          <p className="text-xs text-slate-600">Post-kiosk confidence rate</p>
        </div>
      </div>

      {/* Main Split: Interactive Pre/Post Quiz (Left 7 cols) + Pilot Breakdown Chart (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Pre / Post Assessment */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div
              role="tablist"
              aria-label="Quiz phase selector"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={phase === 'pre'}
                onClick={() => handleSwitchPhase('pre')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  phase === 'pre'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>1. Pre-Quiz</span>
                {preResult && <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={phase === 'post'}
                onClick={() => handleSwitchPhase('post')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  phase === 'post'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>2. Post-Quiz</span>
                {postResult && <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />}
              </button>
            </div>

            {(preResult || postResult) && (
              <button
                type="button"
                onClick={() => {
                  onResetQuizSession();
                  setAnswers({});
                  setPhase('pre');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset My Quiz</span>
              </button>
            )}
          </div>

          {activeResult ? (
            <div className="space-y-5">
              <div className="p-5 rounded-lg bg-teal-50/70 border border-teal-200 space-y-2">
                <p className="text-xs font-semibold text-teal-800">
                  {phase === 'pre' ? 'Pre-Quiz Baseline Recorded' : 'Post-Quiz Complete — Added to Pilot'}
                </p>
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                    {activeResult.scorePct}%
                  </span>
                  <span className="text-sm text-slate-700 tabular-nums">
                    ({activeResult.correctCount} of {activeResult.totalQuestions} correct)
                  </span>
                  {phase === 'post' && personalGainPts !== null && (
                    <span className="text-xs font-semibold text-teal-900 tabular-nums">
                      Personal change: {personalGainPts >= 0 ? `+${personalGainPts}` : personalGainPts} pts vs. Pre-Quiz
                    </span>
                  )}
                </div>
                {phase === 'pre' && !postResult && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleSwitchPhase('post')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Proceed to Post-Quiz</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Show detailed answer explanations on Post-Quiz so students learn from every question */}
              {phase === 'post' && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Evidence-Based Answer Key</h3>
                  {QUIZ_QUESTIONS.map((q, idx) => (
                    <div key={q.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                      <p className="text-xs font-semibold text-slate-900">
                        {idx + 1}. {q.topic} — {q.options[q.correctIndex]}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">{q.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-xs text-slate-600">
                {phase === 'pre'
                  ? 'Answer based on what you already know—your baseline is anonymous and helps track what you learn.'
                  : 'Complete the 5-question check after exploring the simulator and micro-lessons to see your gain and update the live pilot totals.'}
              </p>

              <div className="space-y-5">
                {QUIZ_QUESTIONS.map((q, qIdx) => (
                  <fieldset key={q.id} className="space-y-2.5 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <legend className="text-sm font-semibold text-slate-900 leading-snug">
                      <span className="font-mono text-xs text-teal-800 mr-1.5">0{qIdx + 1}.</span>
                      {q.prompt}
                      <span className="block text-xs font-normal text-slate-500 mt-0.5">
                        Topic: {q.topic}
                      </span>
                    </legend>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = answers[q.id] === optIdx;
                        return (
                          <label
                            key={opt}
                            className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs sm:text-sm cursor-pointer transition-colors ${
                              selected
                                ? 'bg-teal-50/70 border-teal-600 text-slate-900 font-medium'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`${phase}-${q.id}`}
                              checked={selected}
                              onChange={() => handleSelectOption(q.id, optIdx)}
                              className="mt-0.5 accent-teal-700 shrink-0"
                            />
                            <span className="leading-snug">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>

              {phase === 'post' && (
                <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confidentCalling}
                    onChange={(e) => setConfidentCalling(e.target.checked)}
                    className="mt-0.5 accent-teal-700 shrink-0"
                  />
                  <span>
                    After using NEXUS SAFE, I feel confident calling 911 or Campus Safety for a friend
                    under Medical Amnesty without hesitation.
                  </span>
                </label>
              )}

              {validationError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {validationError}
                </p>
              )}

              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                <span>{phase === 'pre' ? 'Record Pre-Quiz Baseline' : 'Submit Post-Quiz & Update Pilot'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Classroom Pilot Mastery Breakdown Chart & Methodology */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Pre vs. Post Mastery by Skill Area
                </h2>
                <p className="text-xs text-slate-500">
                  Paired classmate pilot scores (n = {pilotImpact.participantCount})
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2.5 bg-slate-300 rounded-xs inline-block" aria-hidden="true" />
                Pre-Kiosk
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2.5 bg-teal-700 rounded-xs inline-block" aria-hidden="true" />
                Post-Kiosk
              </span>
            </div>

            <div className="space-y-4 pt-1">
              {pilotImpact.topicBreakdown.map((row) => (
                <div key={row.topic} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{row.topic}</span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      {row.prePct}% → <strong className="text-teal-800">{row.postPct}%</strong>{' '}
                      <span className="text-teal-700">(+{row.gainPts} pts)</span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-300"
                        style={{ width: `${row.prePct}%` }}
                      />
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-700 transition-all duration-300"
                        style={{ width: `${row.postPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">Pilot Evaluation Methodology</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Evaluated with 42 undergraduate classmates across two introductory health seminars using
              anonymous paired Pre/Post 5-item assessments before and after completing one branching
              simulation and one 48-second micro-lesson.
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              The largest gains occurred in recognizing rapid sedative onset (+36 pts) and knowing side
              recovery positioning &amp; Medical Amnesty protections (+38 pts).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

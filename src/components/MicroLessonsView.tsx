import { useEffect, useState } from 'react';
import {
  FileText,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  ShieldCheck,
  AlertTriangle,
  Users,
} from 'lucide-react';
import { MICRO_LESSONS, type LessonChapter } from '../data/education';
import { formatSecondsClock } from '../utils/kioskLogic';

interface LessonVisualProps {
  visualKey: LessonChapter['visualKey'];
  progressPct: number;
}

function LessonInteractiveStage({ visualKey, progressPct }: LessonVisualProps) {
  if (visualKey === 'onset-curve') {
    const markerX = 60 + (progressPct / 100) * 380;
    return (
      <div className="w-full h-full bg-slate-950 p-5 sm:p-7 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-semibold text-white">Symptom Onset Comparison (First 60 Minutes)</span>
          <span className="font-mono tabular-nums text-teal-300">15–30 min rapid drop window</span>
        </div>

        <svg
          viewBox="0 0 480 200"
          role="img"
          aria-label="Graph comparing gradual alcohol curve versus sudden covert sedative impairment within 15 to 30 minutes"
          className="w-full h-44 sm:h-52"
        >
          {/* Coordinate grid */}
          <line x1="60" y1="25" x2="60" y2="165" stroke="#334155" strokeWidth="1.5" />
          <line x1="60" y1="165" x2="450" y2="165" stroke="#334155" strokeWidth="1.5" />
          <line x1="60" y1="95" x2="450" y2="95" stroke="#1e293b" strokeDasharray="4 4" />
          <line x1="60" y1="45" x2="450" y2="45" stroke="#1e293b" strokeDasharray="4 4" />

          {/* Gradual typical alcohol curve */}
          <path
            d="M 60 155 Q 200 140 310 120 T 445 96"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="3"
          />
          <text x="315" y="138" fill="#7dd3fc" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Gradual alcohol curve (1 drink)
          </text>

          {/* Rapid covert sedative curve */}
          <path
            d="M 60 155 C 125 152, 150 55, 225 40 C 300 28, 370 32, 445 35"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.5"
          />
          <text x="190" y="24" fill="#fcd34d" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Covert sedative spike (15–30 min)
          </text>

          {/* Animated time cursor */}
          <line
            x1={markerX}
            y1="25"
            x2={markerX}
            y2="165"
            stroke="#14b8a6"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Axis Labels */}
          <text x="58" y="184" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono, monospace">0m</text>
          <text x="165" y="184" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono, monospace">15m</text>
          <text x="275" y="184" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono, monospace">30m</text>
          <text x="425" y="184" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono, monospace">60m</text>
          <text x="12" y="45" fill="#94a3b8" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">Severe</text>
          <text x="12" y="160" fill="#94a3b8" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">Alert</text>
        </svg>

        <p className="text-xs text-slate-300">
          Key clinical signal: abrupt slurring, heavy limbs, or confusion far beyond drinks consumed.
        </p>
      </div>
    );
  }

  if (visualKey === 'three-ds') {
    return (
      <div className="w-full h-full bg-slate-950 p-5 sm:p-7 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-semibold text-white">The 3 D’s of Low-Conflict Bystander Action</span>
          <Users className="w-4 h-4 text-teal-400" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
          {[
            { num: '01', name: 'Direct', desc: 'Step in calmly: "Hey, let’s grab a sealed drink together."' },
            { num: '02', name: 'Distract', desc: 'Break isolation smoothly: "Our rideshare is outside right now."' },
            { num: '03', name: 'Delegate', desc: 'Alert a host, bartender, RA, or Campus Safety dispatch.' },
          ].map((item) => (
            <div key={item.name} className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
              <span className="font-mono text-xs text-teal-400">{item.num}</span>
              <p className="font-display text-base font-semibold text-white">{item.name}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          Choose whichever D feels safest in the moment—protecting the student always outweighs confrontation.
        </p>
      </div>
    );
  }

  if (visualKey === 'recovery-steps') {
    return (
      <div className="w-full h-full bg-slate-950 p-5 sm:p-7 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-semibold text-white">Side Recovery Position — 4 Airway Steps</span>
          <span className="font-mono text-teal-300">Prevents choking &amp; aspiration</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4">
          {[
            { step: '1', title: 'Roll onto side', text: 'Gently turn body facing you onto one side.' },
            { step: '2', title: 'Support cheek', text: 'Tuck upper hand softly under their cheek.' },
            { step: '3', title: 'Anchor top knee', text: 'Bend upper knee forward to keep them from rolling.' },
            { step: '4', title: 'Tilt chin clear', text: 'Angle mouth slightly downward so airway stays open.' },
          ].map((s) => (
            <div key={s.step} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <span className="font-mono text-xs text-teal-400">Step {s.step}</span>
              <p className="text-xs font-semibold text-white">{s.title}</p>
              <p className="text-[11px] text-slate-300 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-amber-300">
          Monitor breathing continuously until EMS arrives—call 911 immediately if breaths drop below 8/min.
        </p>
      </div>
    );
  }

  if (visualKey === 'drink-habits') {
    return (
      <div className="w-full h-full bg-slate-950 p-5 sm:p-7 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-semibold text-white">Everyday Drink Safety Habits</span>
          <ShieldCheck className="w-4 h-4 text-teal-400" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
          {[
            'Open sealed cans or bottles yourself when available.',
            'If a cup leaves your hand or sight, replace it cleanly—never "taste-test" it.',
            'Watch bartenders or hosts pour directly rather than accepting open cups from strangers.',
            'Pair up with one friend so someone always watches when the other steps away.',
          ].map((habit, i) => (
            <div key={habit} className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2.5">
              <span className="font-mono text-xs text-teal-400 mt-0.5">0{i + 1}</span>
              <p className="text-xs text-slate-200 leading-relaxed">{habit}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          Practical habits reduce risk without blaming anyone—responsibility always rests with the person who tampers.
        </p>
      </div>
    );
  }

  if (visualKey === 'warning-signs') {
    return (
      <div className="w-full h-full bg-slate-950 p-5 sm:p-7 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-semibold text-white">Rapid Red-Flag Checklist</span>
          <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-4">
          {[
            'Sudden dizziness or room spinning',
            'Slurred or repetitive speech',
            'Heavy limbs / trouble standing',
            'Double or blurred vision',
            'Clammy skin or sudden nausea',
            'Slow, shallow, or uneven breathing',
          ].map((flag) => (
            <div key={flag} className="p-3 rounded-lg bg-slate-900 border border-amber-500/30 text-xs text-amber-100 leading-snug">
              {flag}
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-300">
          If two or more appear abruptly after minimal drinking, stay physically with the person and get medical help.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-slate-950 p-5 sm:p-7 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span className="font-semibold text-white">Medical Amnesty &amp; Timely Testing</span>
        <ShieldCheck className="w-4 h-4 text-teal-400" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
        <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
          <p className="font-mono text-xs text-teal-400">6–12 HOUR WINDOW</p>
          <p className="text-sm font-semibold text-white">Ask for Specialized Toxicology</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            GHB and similar sedatives leave the body rapidly. Tell ER clinicians you suspect covert exposure so they order the right panel.
          </p>
        </div>
        <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
          <p className="font-mono text-xs text-teal-400">CAMPUS PROTECTION</p>
          <p className="text-sm font-semibold text-white">Medical Amnesty Applies</p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Students who call 911 or Campus Safety for themselves or a friend are protected from university disciplinary alcohol/drug charges.
          </p>
        </div>
      </div>
      <p className="text-xs text-slate-400">
        Never hesitate to call early out of fear of getting written up.
      </p>
    </div>
  );
}

export function MicroLessonsView() {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(MICRO_LESSONS[0].id);
  const lesson = MICRO_LESSONS.find((l) => l.id === selectedLessonId) ?? MICRO_LESSONS[0];

  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);

  const activeChapterIndex = Math.max(
    0,
    lesson.chapters.reduce((foundIdx, ch, idx) => (elapsedSec >= ch.startSec ? idx : foundIdx), 0)
  );
  const activeChapter = lesson.chapters[activeChapterIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= lesson.durationSec) {
          setIsPlaying(false);
          return lesson.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, lesson.durationSec]);

  function handleSelectLesson(id: string) {
    setSelectedLessonId(id);
    setElapsedSec(0);
    setIsPlaying(false);
  }

  function handleTogglePlay() {
    if (elapsedSec >= lesson.durationSec) {
      setElapsedSec(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  }

  function handleNextChapter() {
    const nextIdx = (activeChapterIndex + 1) % lesson.chapters.length;
    setElapsedSec(lesson.chapters[nextIdx].startSec);
  }

  const overallProgressPct = Math.min(100, Math.round((elapsedSec / lesson.durationSec) * 100));

  return (
    <section aria-labelledby="lessons-heading" className="space-y-6">
      <div className="space-y-1.5 pb-5 border-b border-slate-200 max-w-2xl">
        <p className="text-xs font-medium text-teal-800">
          Short Educational Modules · Under 60 Seconds Each · Captioned for Silent Kiosk Viewing
        </p>
        <h1
          id="lessons-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]"
        >
          Watch &amp; Learn the Essentials
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Interactive captioned micro-lessons designed for public spaces—no headphones required.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive Video/Storyboard Player (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Interactive Visual Canvas */}
          <div className="min-h-[290px] sm:min-h-[340px]">
            <LessonInteractiveStage
              visualKey={activeChapter.visualKey}
              progressPct={overallProgressPct}
            />
          </div>

          {/* Playback Controls & Scrubber */}
          <div className="p-4 sm:p-5 bg-slate-900 text-white border-t border-slate-800 space-y-3">
            <div className="flex items-center gap-3">
              <label htmlFor="lesson-scrubber" className="sr-only">
                Lesson playback timeline
              </label>
              <input
                id="lesson-scrubber"
                type="range"
                min={0}
                max={lesson.durationSec}
                value={elapsedSec}
                onChange={(e) => setElapsedSec(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
              <span className="font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                {formatSecondsClock(elapsedSec)} / {formatSecondsClock(lesson.durationSec)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{elapsedSec >= lesson.durationSec ? 'Replay' : 'Play Lesson'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNextChapter}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Next Chapter</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setElapsedSec(0);
                    setIsPlaying(false);
                  }}
                  aria-label="Restart lesson"
                  className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowTranscript((prev) => !prev)}
                aria-expanded={showTranscript}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showTranscript ? 'Hide Transcript' : 'Full Transcript'}</span>
              </button>
            </div>
          </div>

          {/* Synchronized Caption & Chapter Bar */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-teal-800">
                {activeChapter.title} <span aria-hidden="true">·</span> {lesson.category}
              </p>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                {activeChapter.caption}
              </p>
              <p className="text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 mt-2">
                <strong className="text-slate-900">Remember: </strong>
                {activeChapter.keyFact}
              </p>
            </div>

            {/* Chapter Jump Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100">
              {lesson.chapters.map((ch, idx) => {
                const isCurrent = idx === activeChapterIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setElapsedSec(ch.startSec)}
                    className={`text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-teal-50 border-teal-300 text-teal-950 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block truncate">{ch.title}</span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      Starts {formatSecondsClock(ch.startSec)}
                    </span>
                  </button>
                );
              })}
            </div>

            {showTranscript && (
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-900">Complete Lesson Transcript</h3>
                {lesson.chapters.map((ch) => (
                  <div key={ch.id} className="text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">{ch.title}: </span>
                    {ch.caption}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Lesson Playlist Sidebar (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Micro-Lesson Library
          </h2>
          <div className="space-y-3">
            {MICRO_LESSONS.map((item) => {
              const isSelected = item.id === lesson.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLesson(item.id)}
                  className={`w-full text-left rounded-lg border overflow-hidden transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="aspect-[16/9] bg-slate-900 overflow-hidden">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.thumbnailAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3.5 space-y-1">
                    <p className="text-xs text-slate-500">
                      {item.category} <span aria-hidden="true">·</span> {item.durationLabel}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 leading-snug">{item.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

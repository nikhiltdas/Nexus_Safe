import { useEffect, useState } from 'react';
import { QrCode, RotateCcw } from 'lucide-react';
import { TopBar, type KioskTab } from './components/TopBar';
import { ScenarioSimulator } from './components/ScenarioSimulator';
import { EmergencyHelpView } from './components/EmergencyHelpView';
import { MicroLessonsView } from './components/MicroLessonsView';
import { AiAssistantView } from './components/AiAssistantView';
import { ImpactQuizView } from './components/ImpactQuizView';
import { TakeawayQrModal } from './components/TakeawayQrModal';
import { DiscreetPocketCard } from './components/DiscreetPocketCard';
import type { CampusZoneId } from './data/emergency';
import type { PilotSubmission } from './data/education';
import type { QuizGradeResult } from './utils/kioskLogic';

const STORAGE_KEY = 'nexus-safe-kiosk-session-v1';

interface PersistedKioskState {
  completedScenarioIds: string[];
  preResult: QuizGradeResult | null;
  postResult: QuizGradeResult | null;
  userPilotSubmission: PilotSubmission | null;
  selectedZone: CampusZoneId;
}

const DEFAULT_PERSISTED: PersistedKioskState = {
  completedScenarioIds: [],
  preResult: null,
  postResult: null,
  userPilotSubmission: null,
  selectedZone: 'main-quad',
};

function loadInitialPersisted(): PersistedKioskState {
  if (typeof window === 'undefined') return DEFAULT_PERSISTED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedKioskState>;
    return {
      completedScenarioIds: Array.isArray(parsed.completedScenarioIds)
        ? parsed.completedScenarioIds
        : [],
      preResult: parsed.preResult ?? null,
      postResult: parsed.postResult ?? null,
      userPilotSubmission: parsed.userPilotSubmission ?? null,
      selectedZone: parsed.selectedZone ?? 'main-quad',
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function getInitialUrlFlags(): { isPocketCardRoute: boolean; urlZone: CampusZoneId | null } {
  if (typeof window === 'undefined') {
    return { isPocketCardRoute: false, urlZone: null };
  }
  const params = new URLSearchParams(window.location.search);
  const card = params.get('card');
  const z = params.get('zone');
  const validZones: CampusZoneId[] = [
    'main-quad',
    'north-halls',
    'student-union',
    'off-campus-west',
  ];
  return {
    isPocketCardRoute: card === 'safety',
    urlZone: validZones.includes(z as CampusZoneId) ? (z as CampusZoneId) : null,
  };
}

export default function App() {
  const initialUrl = getInitialUrlFlags();
  const [persisted, setPersisted] = useState<PersistedKioskState>(loadInitialPersisted);
  const [activeTab, setActiveTab] = useState<KioskTab>('simulator');
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [previewPocketCard, setPreviewPocketCard] = useState<boolean>(initialUrl.isPocketCardRoute);
  const [sessionKey, setSessionKey] = useState<number>(0);

  const effectiveZone = initialUrl.urlZone ?? persisted.selectedZone;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors in restricted kiosk modes
    }
  }, [persisted]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab, previewPocketCard]);

  function handleScenarioCompleted(scenarioId: string) {
    setPersisted((prev) => {
      if (prev.completedScenarioIds.includes(scenarioId)) return prev;
      return {
        ...prev,
        completedScenarioIds: [...prev.completedScenarioIds, scenarioId],
      };
    });
  }

  function handleSavePreResult(result: QuizGradeResult) {
    setPersisted((prev) => ({
      ...prev,
      preResult: result,
    }));
  }

  function handleSavePostResult(result: QuizGradeResult, confidentCallingHelp: boolean) {
    setPersisted((prev) => {
      const preBase = prev.preResult;
      const submission: PilotSubmission = {
        id: 'current-student',
        preScorePct: preBase ? preBase.scorePct : Math.max(20, result.scorePct - 20),
        postScorePct: result.scorePct,
        preTopicScores: preBase
          ? preBase.topicScores
          : {
              Recognition: 50,
              Prevention: 50,
              'Bystander Action': 50,
              'Emergency Response': 50,
            },
        postTopicScores: result.topicScores,
        confidentCallingHelpPost: confidentCallingHelp,
      };
      return {
        ...prev,
        postResult: result,
        userPilotSubmission: submission,
      };
    });
  }

  function handleResetQuizSession() {
    setPersisted((prev) => ({
      ...prev,
      preResult: null,
      postResult: null,
      userPilotSubmission: null,
    }));
  }

  function handleWipeKioskSession() {
    setPersisted(DEFAULT_PERSISTED);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setActiveTab('simulator');
    setSessionKey((k) => k + 1);
  }

  if (previewPocketCard) {
    return (
      <DiscreetPocketCard
        zoneId={effectiveZone}
        onExitToKiosk={() => {
          setPreviewPocketCard(false);
          if (typeof window !== 'undefined' && window.location.search.includes('card=safety')) {
            window.history.replaceState({}, '', window.location.pathname);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col kiosk-canvas text-stone-900">
      <TopBar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
        <div key={`${activeTab}-${sessionKey}`} className="animate-kiosk-enter">
            {activeTab === 'simulator' && (
              <ScenarioSimulator
                key={`sim-${sessionKey}`}
                onOpenEmergency={() => setActiveTab('help')}
                onOpenTakeawayQr={() => setQrModalOpen(true)}
                onGoToImpactQuiz={() => setActiveTab('impact')}
                onScenarioCompleted={handleScenarioCompleted}
                completedScenarioIds={persisted.completedScenarioIds}
              />
            )}

            {activeTab === 'learn' && <MicroLessonsView key={`learn-${sessionKey}`} />}

            {activeTab === 'assistant' && (
              <AiAssistantView
                key={`ai-${sessionKey}`}
                onOpenEmergency={() => setActiveTab('help')}
              />
            )}

            {activeTab === 'impact' && (
              <ImpactQuizView
                key={`impact-${sessionKey}`}
                preResult={persisted.preResult}
                postResult={persisted.postResult}
                onSavePreResult={handleSavePreResult}
                onSavePostResult={handleSavePostResult}
                onResetQuizSession={handleResetQuizSession}
                onOpenTakeawayQr={() => setQrModalOpen(true)}
                userPilotSubmission={persisted.userPilotSubmission}
              />
            )}

            {activeTab === 'help' && (
              <EmergencyHelpView
                selectedZone={persisted.selectedZone}
                onSelectZone={(zone) => setPersisted((prev) => ({ ...prev, selectedZone: zone }))}
                onOpenTakeawayQr={() => setQrModalOpen(true)}
              />
            )}
        </div>
      </main>

      {/* Quiet, warm kiosk footer */}
      <footer className="border-t border-stone-200/80 bg-white/75 backdrop-blur-sm mt-auto">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-stone-600">
          <p>
            NEXUS SAFE Campus Awareness Kiosk · Private &amp; educational — in an active emergency, dial 911.
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="inline-flex items-center gap-1.5 font-semibold text-teal-800 hover:text-teal-950 transition-colors whitespace-nowrap cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Discreet QR Takeaway</span>
            </button>
            <button
              type="button"
              onClick={handleWipeKioskSession}
              className="inline-flex items-center gap-1.5 font-medium text-stone-600 hover:text-stone-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Session</span>
            </button>
          </div>
        </div>
      </footer>

      <TakeawayQrModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        selectedZone={persisted.selectedZone}
        onPreviewDiscreetCard={() => {
          setQrModalOpen(false);
          setPreviewPocketCard(true);
        }}
        onWipeKioskSession={handleWipeKioskSession}
      />
    </div>
  );
}

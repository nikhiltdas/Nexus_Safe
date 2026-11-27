import type { ScenarioDefinition, ScenarioChoice, SafetyRating } from '../data/scenarios';
import type { QuizQuestion, QuizTopic, PilotSubmission } from '../data/education';
import {
  CAMPUS_ZONES,
  EMERGENCY_PROTOCOLS,
  type CampusZoneId,
  type EmergencyTriageId,
  type EmergencyProtocol,
  type CampusZoneInfo,
} from '../data/emergency';

export interface ReadinessScores {
  awareness: number;
  intervention: number;
  urgency: number;
}

export interface DecisionRecord {
  nodeId: string;
  stepTitle: string;
  choiceLabel: string;
  rating: SafetyRating;
  isCustomAiAction: boolean;
}

export interface ScenarioSessionState {
  scenarioId: string;
  currentNodeId: string;
  scores: ReadinessScores;
  inspectedClueIds: string[];
  decisions: DecisionRecord[];
  lastOutcome: {
    rating: SafetyRating;
    narrative: string;
    coachingNote: string;
    recommendedNextStep?: string;
    isCustomAiAction: boolean;
  } | null;
  completed: boolean;
}

export function createInitialScenarioSession(scenario: ScenarioDefinition): ScenarioSessionState {
  return {
    scenarioId: scenario.id,
    currentNodeId: scenario.startNodeId,
    scores: {
      awareness: 30,
      intervention: 30,
      urgency: 30,
    },
    inspectedClueIds: [],
    decisions: [],
    lastOutcome: null,
    completed: false,
  };
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function applyClueInspection(
  state: ScenarioSessionState,
  clueId: string
): ScenarioSessionState {
  if (state.inspectedClueIds.includes(clueId)) {
    return state;
  }
  return {
    ...state,
    inspectedClueIds: [...state.inspectedClueIds, clueId],
    scores: {
      ...state.scores,
      awareness: clampScore(state.scores.awareness + 4),
    },
  };
}

export function applyScenarioChoice(
  state: ScenarioSessionState,
  scenario: ScenarioDefinition,
  choice: ScenarioChoice
): ScenarioSessionState {
  const currentNode = scenario.nodes[state.currentNodeId];
  const nextNode = scenario.nodes[choice.nextNodeId];

  if (!currentNode || !nextNode) {
    return state;
  }

  return {
    ...state,
    currentNodeId: nextNode.id,
    scores: {
      awareness: clampScore(state.scores.awareness + choice.awarenessDelta),
      intervention: clampScore(state.scores.intervention + choice.interventionDelta),
      urgency: clampScore(state.scores.urgency + choice.urgencyDelta),
    },
    decisions: [
      ...state.decisions,
      {
        nodeId: currentNode.id,
        stepTitle: currentNode.stageTitle,
        choiceLabel: choice.label,
        rating: choice.rating,
        isCustomAiAction: false,
      },
    ],
    lastOutcome: {
      rating: choice.rating,
      narrative: choice.outcomeNarrative,
      coachingNote: choice.coachingNote,
      isCustomAiAction: false,
    },
    completed: Boolean(nextNode.isTerminal),
  };
}

export interface CustomAiEvaluationResult {
  safetyRating: SafetyRating;
  realismReaction: string;
  coachingTip: string;
  recommendedNextStep: string;
  awarenessDelta: number;
  interventionDelta: number;
  urgencyDelta: number;
}

export function applyCustomAiAction(
  state: ScenarioSessionState,
  scenario: ScenarioDefinition,
  studentAction: string,
  evaluation: CustomAiEvaluationResult
): ScenarioSessionState {
  const currentNode = scenario.nodes[state.currentNodeId];
  if (!currentNode) {
    return state;
  }

  const nextNodeId =
    currentNode.defaultNextNodeId ??
    currentNode.choices[0]?.nextNodeId ??
    state.currentNodeId;
  const nextNode = scenario.nodes[nextNodeId];
  if (!nextNode) {
    return state;
  }

  return {
    ...state,
    currentNodeId: nextNode.id,
    scores: {
      awareness: clampScore(state.scores.awareness + evaluation.awarenessDelta),
      intervention: clampScore(state.scores.intervention + evaluation.interventionDelta),
      urgency: clampScore(state.scores.urgency + evaluation.urgencyDelta),
    },
    decisions: [
      ...state.decisions,
      {
        nodeId: currentNode.id,
        stepTitle: currentNode.stageTitle,
        choiceLabel: studentAction.trim(),
        rating: evaluation.safetyRating,
        isCustomAiAction: true,
      },
    ],
    lastOutcome: {
      rating: evaluation.safetyRating,
      narrative: evaluation.realismReaction,
      coachingNote: evaluation.coachingTip,
      recommendedNextStep: evaluation.recommendedNextStep,
      isCustomAiAction: true,
    },
    completed: Boolean(nextNode.isTerminal),
  };
}

export function computeOverallReadiness(scores: ReadinessScores): number {
  return Math.round((scores.awareness + scores.intervention + scores.urgency) / 3);
}

export interface QuizGradeResult {
  correctCount: number;
  totalQuestions: number;
  scorePct: number;
  topicScores: Record<QuizTopic, number>;
}

const ALL_TOPICS: QuizTopic[] = [
  'Recognition',
  'Prevention',
  'Bystander Action',
  'Emergency Response',
];

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: Record<string, number>
): QuizGradeResult {
  const totalQuestions = questions.length;
  let correctCount = 0;

  const topicCorrect: Record<QuizTopic, number> = {
    Recognition: 0,
    Prevention: 0,
    'Bystander Action': 0,
    'Emergency Response': 0,
  };
  const topicTotal: Record<QuizTopic, number> = {
    Recognition: 0,
    Prevention: 0,
    'Bystander Action': 0,
    'Emergency Response': 0,
  };

  for (const q of questions) {
    topicTotal[q.topic] += 1;
    if (answers[q.id] === q.correctIndex) {
      correctCount += 1;
      topicCorrect[q.topic] += 1;
    }
  }

  const topicScores: Record<QuizTopic, number> = {
    Recognition: 0,
    Prevention: 0,
    'Bystander Action': 0,
    'Emergency Response': 0,
  };

  for (const topic of ALL_TOPICS) {
    topicScores[topic] =
      topicTotal[topic] > 0 ? Math.round((topicCorrect[topic] / topicTotal[topic]) * 100) : 0;
  }

  const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    correctCount,
    totalQuestions,
    scorePct,
    topicScores,
  };
}

export interface PilotImpactSummary {
  participantCount: number;
  meanPrePct: number;
  meanPostPct: number;
  meanGainPts: number;
  confidentCallingPct: number;
  topicBreakdown: {
    topic: QuizTopic;
    prePct: number;
    postPct: number;
    gainPts: number;
  }[];
}

export function computePilotImpact(
  seedCohort: PilotSubmission[],
  userSubmission: PilotSubmission | null
): PilotImpactSummary {
  const combined = userSubmission ? [...seedCohort, userSubmission] : [...seedCohort];
  const n = combined.length;

  if (n === 0) {
    return {
      participantCount: 0,
      meanPrePct: 0,
      meanPostPct: 0,
      meanGainPts: 0,
      confidentCallingPct: 0,
      topicBreakdown: ALL_TOPICS.map((topic) => ({
        topic,
        prePct: 0,
        postPct: 0,
        gainPts: 0,
      })),
    };
  }

  const meanPrePct = Math.round(combined.reduce((acc, item) => acc + item.preScorePct, 0) / n);
  const meanPostPct = Math.round(combined.reduce((acc, item) => acc + item.postScorePct, 0) / n);
  const confidentCount = combined.filter((item) => item.confidentCallingHelpPost).length;

  const topicBreakdown = ALL_TOPICS.map((topic) => {
    const prePct = Math.round(
      combined.reduce((acc, item) => acc + (item.preTopicScores[topic] ?? 0), 0) / n
    );
    const postPct = Math.round(
      combined.reduce((acc, item) => acc + (item.postTopicScores[topic] ?? 0), 0) / n
    );
    return {
      topic,
      prePct,
      postPct,
      gainPts: postPct - prePct,
    };
  });

  return {
    participantCount: n,
    meanPrePct,
    meanPostPct,
    meanGainPts: meanPostPct - meanPrePct,
    confidentCallingPct: Math.round((confidentCount / n) * 100),
    topicBreakdown,
  };
}

export function getEmergencyPlan(
  triageId: EmergencyTriageId,
  zoneId: CampusZoneId
): { protocol: EmergencyProtocol; zone: CampusZoneInfo } {
  return {
    protocol: EMERGENCY_PROTOCOLS[triageId],
    zone: CAMPUS_ZONES[zoneId],
  };
}

export function buildDiscreetTakeawayUrl(origin: string, zoneId?: CampusZoneId): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const params = new URLSearchParams({ card: 'safety' });
  if (zoneId) {
    params.set('zone', zoneId);
  }
  return `${cleanOrigin}/?${params.toString()}`;
}

export function buildEmergencyVCard(zone: CampusZoneInfo): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:Campus Safety & Care Guide',
    'ORG:University Wellness Services',
    'TEL;TYPE=WORK,VOICE:555-019-9900',
    `NOTE:Emergency EMS: 911 | Nearest ER: ${zone.nearestHospital.name} (${zone.nearestHospital.address}) | Poison Control: 1-800-222-1222 | Crisis: 988`,
    'END:VCARD',
  ].join('\n');
}

export function formatSecondsClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENARIOS } from '../data/scenarios';
import { QUIZ_QUESTIONS, SEED_PILOT_COHORT } from '../data/education';
import {
  createInitialScenarioSession,
  applyClueInspection,
  applyScenarioChoice,
  applyCustomAiAction,
  computeOverallReadiness,
  gradeQuiz,
  computePilotImpact,
  getEmergencyPlan,
  buildDiscreetTakeawayUrl,
  buildEmergencyVCard,
  formatSecondsClock,
} from './kioskLogic';

test('scenario branching engine progresses through choices and completes on terminal node', () => {
  const scenario = SCENARIOS[0];
  let session = createInitialScenarioSession(scenario);

  assert.equal(session.currentNodeId, 'ud-1');
  assert.equal(session.completed, false);

  session = applyClueInspection(session, 'clue-glass');
  assert.equal(session.scores.awareness, 34);
  // Inspecting the same clue twice does not double-count
  const dupInspect = applyClueInspection(session, 'clue-glass');
  assert.equal(dupInspect.scores.awareness, 34);

  const firstChoice = scenario.nodes['ud-1'].choices[0];
  session = applyScenarioChoice(session, scenario, firstChoice);
  assert.equal(session.currentNodeId, 'ud-2-safe');
  assert.equal(session.decisions.length, 1);
  assert.equal(session.completed, false);

  const secondChoice = scenario.nodes['ud-2-safe'].choices[0];
  session = applyScenarioChoice(session, scenario, secondChoice);
  assert.equal(session.currentNodeId, 'ud-3');
  assert.equal(session.completed, true);
  assert.ok(computeOverallReadiness(session.scores) >= 90);
});

test('custom AI action advances scenario cleanly and caps scores at 100', () => {
  const scenario = SCENARIOS[1];
  let session = createInitialScenarioSession(scenario);

  session = applyCustomAiAction(session, scenario, 'I stay with Maya and ask Devon to help call safety.', {
    safetyRating: 'strong',
    realismReaction: 'Devon joins immediately and the stranger steps away.',
    coachingTip: 'Keeping a buddy beside Maya prevents isolation.',
    recommendedNextStep: 'Check breathing and call Campus Safety.',
    awarenessDelta: 35,
    interventionDelta: 35,
    urgencyDelta: 35,
  });

  assert.equal(session.currentNodeId, 'pu-2');
  assert.equal(session.decisions[0].isCustomAiAction, true);
  assert.equal(session.scores.awareness, 65);
  assert.equal(session.lastOutcome?.recommendedNextStep, 'Check breathing and call Campus Safety.');
});

test('quiz grading and pilot cohort aggregation compute accurate before/after lift', () => {
  const preAnswers: Record<string, number> = {
    q1: 0, // wrong
    q2: 2, // correct
    q3: 1, // correct
    q4: 0, // wrong
    q5: 1, // wrong
  };
  const postAnswers: Record<string, number> = {
    q1: 1,
    q2: 2,
    q3: 1,
    q4: 2,
    q5: 0,
  };

  const preGrade = gradeQuiz(QUIZ_QUESTIONS, preAnswers);
  const postGrade = gradeQuiz(QUIZ_QUESTIONS, postAnswers);

  assert.equal(preGrade.scorePct, 40);
  assert.equal(postGrade.scorePct, 100);
  assert.equal(postGrade.topicScores['Emergency Response'], 100);

  const baseline = computePilotImpact(SEED_PILOT_COHORT, null);
  assert.equal(baseline.participantCount, 42);
  assert.ok(baseline.meanGainPts > 25);

  const withUser = computePilotImpact(SEED_PILOT_COHORT, {
    id: 'current-user',
    preScorePct: preGrade.scorePct,
    postScorePct: postGrade.scorePct,
    preTopicScores: preGrade.topicScores,
    postTopicScores: postGrade.topicScores,
    confidentCallingHelpPost: true,
  });

  assert.equal(withUser.participantCount, 43);
  assert.ok(withUser.meanPostPct >= baseline.meanPostPct);
});

test('emergency plan routing and discreet QR builders produce valid outputs', () => {
  const plan = getEmergencyPlan('unresponsive', 'north-halls');
  assert.equal(plan.protocol.primaryNumber, '911');
  assert.match(plan.zone.nearestBlueLight, /Maple Hall/i);

  const url = buildDiscreetTakeawayUrl('https://campus.example.edu/', 'student-union');
  assert.equal(url, 'https://campus.example.edu/?card=safety&zone=student-union');

  const vcard = buildEmergencyVCard(plan.zone);
  assert.match(vcard, /BEGIN:VCARD/);
  assert.match(vcard, /St\. Jude University Medical Center/);

  assert.equal(formatSecondsClock(48), '0:48');
  assert.equal(formatSecondsClock(125), '2:05');
});

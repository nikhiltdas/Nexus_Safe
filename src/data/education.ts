export type QuizTopic = 'Recognition' | 'Prevention' | 'Bystander Action' | 'Emergency Response';

export interface LessonChapter {
  id: string;
  title: string;
  startSec: number;
  durationSec: number;
  caption: string;
  keyFact: string;
  visualKey: 'onset-curve' | 'warning-signs' | 'three-ds' | 'drink-habits' | 'recovery-steps' | 'amnesty-shield';
}

export interface MicroLesson {
  id: string;
  title: string;
  subtitle: string;
  durationSec: number;
  durationLabel: string;
  category: string;
  thumbnailUrl: string;
  thumbnailAlt: string;
  chapters: LessonChapter[];
}

export interface QuizQuestion {
  id: string;
  topic: QuizTopic;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PilotSubmission {
  id: string;
  preScorePct: number;
  postScorePct: number;
  preTopicScores: Record<QuizTopic, number>;
  postTopicScores: Record<QuizTopic, number>;
  confidentCallingHelpPost: boolean;
}

export const MICRO_LESSONS: MicroLesson[] = [
  {
    id: 'lesson-red-flags',
    title: 'Spotting Covert Exposure in 60 Seconds',
    subtitle: 'How rapid sedative onset differs from normal alcohol effects, and the physical cues to catch early.',
    durationSec: 48,
    durationLabel: '0:48 lesson',
    category: 'Recognition',
    thumbnailUrl: '/src/assets/images/scenario_party_unwell_1795752731857.jpg',
    thumbnailAlt: 'Friend checking on a suddenly disoriented student at a gathering',
    chapters: [
      {
        id: 'rf-1',
        title: '01. The Rapid Drop-Off Curve',
        startSec: 0,
        durationSec: 16,
        caption:
          'Typical alcohol impairment builds gradually across multiple drinks. Covert sedatives such as GHB or Rohypnol often trigger sharp disorientation within 15 to 30 minutes—even after a single beverage.',
        keyFact: 'Watch for impairment that does not match what the person actually consumed.',
        visualKey: 'onset-curve',
      },
      {
        id: 'rf-2',
        title: '02. Physical & Behavioral Warning Signs',
        startSec: 16,
        durationSec: 16,
        caption:
          'Early warning signs include sudden heavy limbs, slurred speech, tunnel or double vision, inability to focus on a phone screen, sudden nausea, or repeating the same phrase.',
        keyFact: 'Most covertly added substances are colorless, odorless, and tasteless.',
        visualKey: 'warning-signs',
      },
      {
        id: 'rf-3',
        title: '03. The Toxicology Testing Window',
        startSec: 32,
        durationSec: 16,
        caption:
          'If exposure is suspected, seeking medical care promptly matters: GHB can clear from urine in under 12 hours and blood in under 6 hours. Ask the clinician for a dedicated drug-facilitated toxicology screen.',
        keyFact: 'Standard hospital drug screens often do not include GHB unless specifically requested.',
        visualKey: 'amnesty-shield',
      },
    ],
  },
  {
    id: 'lesson-bystander',
    title: 'Drink Safety & Active Bystander Habits',
    subtitle: 'Low-conflict habits and the 3 D’s framework to interrupt risky moments safely without escalating.',
    durationSec: 45,
    durationLabel: '0:45 lesson',
    category: 'Prevention & Bystander Action',
    thumbnailUrl: '/src/assets/images/scenario_unattended_drink_1795752729919.jpg',
    thumbnailAlt: 'Iced beverage on a wooden table at a campus social event',
    chapters: [
      {
        id: 'by-1',
        title: '01. Practical Drink Habits',
        startSec: 0,
        durationSec: 15,
        caption:
          'Choose sealed cans or bottles you open yourself, keep your glass in hand rather than on shared tables, and if a drink leaves your line of sight for even a moment, replace it without hesitation.',
        keyFact: 'A $4 drink is never worth gambling on—replace it cleanly without tasting.',
        visualKey: 'drink-habits',
      },
      {
        id: 'by-2',
        title: '02. The 3 D’s of Safe Intervention',
        startSec: 15,
        durationSec: 15,
        caption:
          'Direct: step in calmly ("Hey, let’s grab a fresh drink"). Distract: interrupt an isolating conversation ("Our ride is outside"). Delegate: alert a host, bartender, RA, or campus safety officer.',
        keyFact: 'You never need to confront someone aggressively to disrupt a dangerous situation.',
        visualKey: 'three-ds',
      },
      {
        id: 'by-3',
        title: '03. The Arrival-to-Home Buddy Pact',
        startSec: 30,
        durationSec: 15,
        caption:
          'Arrive together, check in every 45 minutes, and share live locations with one trusted friend. Never let an impaired classmate leave with an unfamiliar person—even if they claim to know them.',
        keyFact: 'Sticking together eliminates the primary window of vulnerability.',
        visualKey: 'amnesty-shield',
      },
    ],
  },
  {
    id: 'lesson-first-10-mins',
    title: 'The First 10 Minutes: Recovery & Amnesty',
    subtitle: 'Exact steps to protect breathing, place someone in the recovery position, and call 911 with confidence.',
    durationSec: 48,
    durationLabel: '0:48 lesson',
    category: 'Emergency Response',
    thumbnailUrl: '/src/assets/images/learn_bystander_safety_1795752733344.jpg',
    thumbnailAlt: 'Students walking safely along a twilight campus pathway near an illuminated safety kiosk',
    chapters: [
      {
        id: 'fm-1',
        title: '01. Never Leave Them to "Sleep It Off"',
        startSec: 0,
        durationSec: 16,
        caption:
          'Sedatives combined with alcohol suppress breathing reflexes and can cause sudden loss of consciousness. Stay physically present and check breathing rate every minute.',
        keyFact: 'Fewer than 8 breaths per minute or blue lips means call 911 immediately.',
        visualKey: 'warning-signs',
      },
      {
        id: 'fm-2',
        title: '02. Side Recovery Position',
        startSec: 16,
        durationSec: 16,
        caption:
          'Roll the person gently onto their side, place their upper hand under their cheek, bend their top knee forward for stability, and tilt the chin slightly upward so fluids drain away from the airway.',
        keyFact: 'The recovery position prevents choking if vomiting occurs while waiting for EMS.',
        visualKey: 'recovery-steps',
      },
      {
        id: 'fm-3',
        title: '03. Medical Amnesty Protects Callers',
        startSec: 32,
        durationSec: 16,
        caption:
          'Campus Medical Amnesty and Good Samaritan policies protect students who seek emergency medical help for themselves or a peer from university conduct penalties for underage drinking or substance use.',
        keyFact: 'Calling early saves lives—and your campus policy is built to back you up.',
        visualKey: 'amnesty-shield',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Recognition',
    prompt:
      'A friend has only had one light drink over an hour, yet suddenly slurs their words, struggles to stand, and says their vision is doubling. What is the safest interpretation?',
    options: [
      'They are probably just dehydrated and need strong black coffee.',
      'This rapid, disproportionate onset is a medical warning sign of possible covert drug exposure.',
      'If their drink looked clear and tasted normal, it cannot have been tampered with.',
      'They should lie flat on their back in a quiet room until it passes.',
    ],
    correctIndex: 1,
    explanation:
      'Sudden impairment that far exceeds alcohol intake is a primary clinical warning sign of covert sedative exposure. Most implicated substances are colorless and tasteless.',
  },
  {
    id: 'q2',
    topic: 'Prevention',
    prompt:
      'You return from the restroom and suspect someone lingered near your friend’s unattended cup. What is the safest immediate action?',
    options: [
      'Take a small taste yourself to check for bitterness before letting them drink.',
      'Smell the cup and check whether the ice has melted evenly.',
      'Replace the drink cleanly with a fresh sealed beverage and discard or secure the unattended cup.',
      'Top it off with extra soda so any trace would be diluted.',
    ],
    correctIndex: 2,
    explanation:
      'Taste, odor, and appearance cannot reliably detect covert drugs. Always replace any drink that left your line of sight.',
  },
  {
    id: 'q3',
    topic: 'Bystander Action',
    prompt:
      'At an off-campus gathering, a barely known acquaintance insists on walking your drowsy, disoriented classmate back to the dorms alone. Which bystander approach is safest?',
    options: [
      'Let them go if they say they live in the same residence hall.',
      'Step in calmly ("We came together, I’ve got them"), keep your classmate with trusted friends, and alert a host or safety line.',
      'Start a loud argument in the hallway while leaving your classmate unattended on the couch.',
      'Order a solo rideshare for your classmate so they can get home faster.',
    ],
    correctIndex: 1,
    explanation:
      'Calmly interrupting isolation (Direct) and bringing in a trusted peer or staff member (Delegate) keeps the impaired student continuously protected.',
  },
  {
    id: 'q4',
    topic: 'Emergency Response',
    prompt:
      'A classmate becomes semi-conscious and their breathing slows down. While waiting for 911 paramedics, how should you position them?',
    options: [
      'Flat on their back with a pillow behind their head.',
      'Propped upright in a chair with cold water.',
      'On their side in the recovery position with top knee bent forward and airway clear.',
      'Walk them briskly around the block to keep their heart rate up.',
    ],
    correctIndex: 2,
    explanation:
      'The side recovery position keeps the tongue from blocking the airway and allows fluids to drain safely if vomiting occurs.',
  },
  {
    id: 'q5',
    topic: 'Emergency Response',
    prompt:
      'Why does seeking prompt medical evaluation matter if covert drink spiking (such as GHB) is suspected, even if the student is still awake?',
    options: [
      'Symptoms can worsen rapidly over 30–60 minutes, and substances like GHB can clear the body within 6–12 hours.',
      'Hospitals automatically notify university disciplinary boards unless you wait 24 hours.',
      'Waiting until the next afternoon makes toxicology results more accurate.',
      'Medical care is only needed if someone loses consciousness completely.',
    ],
    correctIndex: 0,
    explanation:
      'Delayed sedation can still affect breathing, Medical Amnesty protects students seeking help, and specialized toxicology windows close quickly (6–12 hours for GHB).',
  },
];

// Realistic anonymized Fall Campus Classroom Pilot cohort (n = 42 classmates)
// Used to demonstrate measurable pre/post awareness gains and updated live when the current user completes their quiz.
export const SEED_PILOT_COHORT: PilotSubmission[] = [
  { id: 'p01', preScorePct: 40, postScorePct: 100, preTopicScores: { Recognition: 50, Prevention: 50, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p02', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 50, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p03', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p04', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p05', preScorePct: 20, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 0 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p06', preScorePct: 80, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p07', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p08', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p09', preScorePct: 60, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p10', preScorePct: 40, postScorePct: 100, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 0 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p11', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p12', preScorePct: 80, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p13', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: false },
  { id: 'p14', preScorePct: 60, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p15', preScorePct: 40, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p16', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p17', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 0 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p18', preScorePct: 60, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p19', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p20', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p21', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p22', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p23', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p24', preScorePct: 80, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p25', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p26', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p27', preScorePct: 20, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 0 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: false },
  { id: 'p28', preScorePct: 60, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p29', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p30', preScorePct: 40, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 0 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p31', preScorePct: 60, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p32', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p33', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p34', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p35', preScorePct: 80, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p36', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p37', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p38', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 0 }, postTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p39', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p40', preScorePct: 40, postScorePct: 80, preTopicScores: { Recognition: 0, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
  { id: 'p41', preScorePct: 60, postScorePct: 100, preTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 0, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 100 }, confidentCallingHelpPost: true },
  { id: 'p42', preScorePct: 60, postScorePct: 80, preTopicScores: { Recognition: 100, Prevention: 0, 'Bystander Action': 100, 'Emergency Response': 50 }, postTopicScores: { Recognition: 100, Prevention: 100, 'Bystander Action': 100, 'Emergency Response': 50 }, confidentCallingHelpPost: true },
];

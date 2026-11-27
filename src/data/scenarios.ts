export type SafetyRating = 'strong' | 'cautious' | 'risky';

export interface EnvironmentalClue {
  id: string;
  label: string;
  detail: string;
  signalType: 'warning' | 'context';
}

export interface ScenarioChoice {
  id: string;
  label: string;
  rationaleHint: string;
  rating: SafetyRating;
  outcomeNarrative: string;
  coachingNote: string;
  awarenessDelta: number;
  interventionDelta: number;
  urgencyDelta: number;
  nextNodeId: string;
}

export interface ScenarioNode {
  id: string;
  stepNumber: number;
  totalSteps: number;
  stageTitle: string;
  timeStamp: string;
  narrative: string;
  clues: EnvironmentalClue[];
  choices: ScenarioChoice[];
  defaultNextNodeId?: string;
  isTerminal?: boolean;
  summaryTakeaway?: string;
}

export interface ScenarioDefinition {
  id: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  setting: string;
  durationLabel: string;
  focusArea: string;
  imageUrl: string;
  imageAlt: string;
  startNodeId: string;
  nodes: Record<string, ScenarioNode>;
}

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'unattended-drink',
    shortTitle: 'Unattended Drink',
    title: 'The Unattended Drink',
    subtitle: 'A friend steps away from the table at a crowded student mixer. Something feels off when they return.',
    setting: 'Off-Campus Loft Social · 9:40 PM',
    durationLabel: '3 min simulation',
    focusArea: 'Drink Safety & Bystander Action',
    imageUrl: '/src/assets/images/scenario_unattended_drink_1795752729919.jpg',
    imageAlt: 'A glass of iced soda left briefly unattended on a wooden table at a crowded student gathering',
    startNodeId: 'ud-1',
    nodes: {
      'ud-1': {
        id: 'ud-1',
        stepNumber: 1,
        totalSteps: 3,
        stageTitle: 'A Brief Absence at the Table',
        timeStamp: '9:40 PM',
        narrative:
          'Your roommate Sam sets down a half-finished iced soda to greet someone near the doorway. While you glance away for twenty seconds, an unfamiliar guest lingers right beside the table, shifts their jacket sleeve over Sam’s glass, and quickly walks off into the crowd. Sam walks back smiling and reaches for the straw.',
        clues: [
          {
            id: 'clue-glass',
            label: 'Inspect the glass',
            detail:
              'The ice has shifted slightly and faint fizzy bubbles are rising faster near the bottom—though many sedatives are completely colorless, odorless, and tasteless.',
            signalType: 'warning',
          },
          {
            id: 'clue-room',
            label: 'Check the surrounding crowd',
            detail:
              'The person who hovered near the table is now watching from across the room near the hallway entrance.',
            signalType: 'warning',
          },
          {
            id: 'clue-bar',
            label: 'Locate the drink station',
            detail:
              'Sealed cans and fresh cups are available ten feet away at the kitchen counter.',
            signalType: 'context',
          },
        ],
        choices: [
          {
            id: 'ud-1-a',
            label: 'Casually intercept Sam, offer to grab a fresh sealed drink, and quietly explain what you saw.',
            rationaleHint: 'Direct + low-conflict',
            rating: 'strong',
            outcomeNarrative:
              'You lightly tap Sam’s arm before they take a sip: "Hey, let’s grab a sealed can from the kitchen—someone leaned right over your cup while you were up." Sam pauses, appreciates the heads-up, and sets the glass aside.',
            coachingNote:
              'Intervening before consumption is the highest-impact move. Keeping your tone calm prevents embarrassment and stops Sam from brushing off the concern.',
            awarenessDelta: 34,
            interventionDelta: 34,
            urgencyDelta: 28,
            nextNodeId: 'ud-2-safe',
          },
          {
            id: 'ud-1-b',
            label: 'Tell Sam to taste a tiny sip first to see if it tastes salty or bitter.',
            rationaleHint: 'Checking by taste',
            rating: 'risky',
            outcomeNarrative:
              'Sam takes a small sip and says it tastes completely normal, then drinks another mouthful. Ten minutes later, Sam suddenly complains that the room is spinning and their legs feel heavy.',
            coachingNote:
              'Never rely on taste, smell, or visual fizz to clear a drink. Common covert sedatives like Rohypnol or ketamine are often undetectable, and even a small dose can impair balance rapidly.',
            awarenessDelta: 10,
            interventionDelta: 8,
            urgencyDelta: 10,
            nextNodeId: 'ud-2-exposed',
          },
          {
            id: 'ud-1-c',
            label: 'Loudly accuse the stranger across the room in front of everyone.',
            rationaleHint: 'Public confrontation',
            rating: 'cautious',
            outcomeNarrative:
              'Raising your voice draws stares and makes the stranger hostile, escalating tension in a crowded room—while Sam still holds the unattended glass looking confused.',
            coachingNote:
              'Confronting someone publicly can escalate physical risk and distract you from your primary priority: securing your friend and the drink safely.',
            awarenessDelta: 24,
            interventionDelta: 14,
            urgencyDelta: 16,
            nextNodeId: 'ud-2-safe',
          },
        ],
        defaultNextNodeId: 'ud-2-safe',
      },
      'ud-2-safe': {
        id: 'ud-2-safe',
        stepNumber: 2,
        totalSteps: 3,
        stageTitle: 'Securing the Area & Protecting Others',
        timeStamp: '9:46 PM',
        narrative:
          'Sam didn’t drink from the glass and now has a sealed soda. However, the unattended glass is still sitting on the corner table where someone else could mistakenly pick it up, and the same individual is now chatting near the punch bowl.',
        clues: [
          {
            id: 'clue-host',
            label: 'Spot the event host',
            detail:
              'The student organization host is standing near the music console and has direct contact with building security.',
            signalType: 'context',
          },
          {
            id: 'clue-cup',
            label: 'Check the discarded glass',
            detail:
              'Leaving the questionable glass out risks accidental exposure for another guest—or losing evidence if Sam wants to report it.',
            signalType: 'warning',
          },
        ],
        choices: [
          {
            id: 'ud-2s-a',
            label: 'Quietly alert the host/security, move the glass out of reach, and stick together with Sam.',
            rationaleHint: 'Delegate + prevent further harm',
            rating: 'strong',
            outcomeNarrative:
              'You pour out or hand the sealed/covered glass to the host as requested, briefly describe what happened without causing panic, and agree to use a buddy system for the rest of the night.',
            coachingNote:
              'Delegating to a host, bartender, or campus staff protects other students in the room while keeping you and Sam out of direct confrontation.',
            awarenessDelta: 33,
            interventionDelta: 34,
            urgencyDelta: 34,
            nextNodeId: 'ud-3',
          },
          {
            id: 'ud-2s-b',
            label: 'Leave the glass on the table and head outside with Sam without telling anyone.',
            rationaleHint: 'Exit without alerting',
            rating: 'cautious',
            outcomeNarrative:
              'You and Sam step away safely, which protects Sam immediately—but the glass stays on the table and other guests around the punch bowl remain unaware.',
            coachingNote:
              'Getting your friend to safety always comes first, and a quick 20-second heads-up to a host or venue staff multiplies safety across the room.',
            awarenessDelta: 22,
            interventionDelta: 20,
            urgencyDelta: 24,
            nextNodeId: 'ud-3',
          },
        ],
        defaultNextNodeId: 'ud-3',
      },
      'ud-2-exposed': {
        id: 'ud-2-exposed',
        stepNumber: 2,
        totalSteps: 3,
        stageTitle: 'Rapid Symptom Onset',
        timeStamp: '9:54 PM',
        narrative:
          'Less than fifteen minutes after that sip, Sam’s eyelids droop, their speech slows noticeably, and they grip your shoulder saying, "I feel way too dizzy—this isn’t normal." The stranger who was near the table walks over offering to "get Sam some air outside."',
        clues: [
          {
            id: 'clue-onset',
            label: 'Assess symptom speed',
            detail:
              'Sudden dizziness and motor loss within 15–20 minutes after minimal or zero alcohol is a classic clinical red flag for covert sedative exposure.',
            signalType: 'warning',
          },
          {
            id: 'clue-stranger',
            label: 'Evaluate the offer to help',
            detail:
              'Isolating a disoriented student away from friends is a primary secondary risk factor.',
            signalType: 'warning',
          },
        ],
        choices: [
          {
            id: 'ud-2e-a',
            label: 'Firmly decline the stranger, stay physically with Sam, call Campus Safety / 911, and secure the remaining drink if safe.',
            rationaleHint: 'Immediate protection + medical escalation',
            rating: 'strong',
            outcomeNarrative:
              'You tell the stranger firmly, "I’ve got Sam—we’re waiting right here for our ride and Campus Health." You keep Sam seated upright, alert the host, and call for medical evaluation.',
            coachingNote:
              'Never let an impaired friend leave with someone you do not completely trust. Prompt medical evaluation matters because substances like GHB clear the bloodstream within 6–12 hours.',
            awarenessDelta: 34,
            interventionDelta: 35,
            urgencyDelta: 35,
            nextNodeId: 'ud-3',
          },
          {
            id: 'ud-2e-b',
            label: 'Walk Sam to an empty upstairs bedroom so they can "sleep it off" alone.',
            rationaleHint: 'Leave to rest',
            rating: 'risky',
            outcomeNarrative:
              'Left unmonitored, a person exposed to sedatives can lose consciousness, stop breathing evenly, or aspirate if they vomit.',
            coachingNote:
              'Never leave a suddenly disoriented person alone to sleep it off. Continuous monitoring and early medical assessment save lives.',
            awarenessDelta: 8,
            interventionDelta: 6,
            urgencyDelta: 6,
            nextNodeId: 'ud-3',
          },
        ],
        defaultNextNodeId: 'ud-3',
      },
      'ud-3': {
        id: 'ud-3',
        stepNumber: 3,
        totalSteps: 3,
        stageTitle: 'Simulation Complete',
        timeStamp: '10:05 PM',
        narrative:
          'You have navigated the full decision path for The Unattended Drink. Review your readiness profile and tailored coaching below, or save a discreet safety card to your phone.',
        clues: [],
        choices: [],
        isTerminal: true,
        summaryTakeaway:
          'Replace any drink that leaves your sight—never test it by taste—and use calm Direct + Delegate steps to protect both your friend and the wider room.',
      },
    },
  },
  {
    id: 'party-unwell',
    shortTitle: 'Unwell at a Party',
    title: 'Unusually Unwell at a Party',
    subtitle: 'A classmate seems suddenly disoriented after a single drink, and someone unfamiliar insists on walking them home.',
    setting: 'Student House Gathering · 11:15 PM',
    durationLabel: '3 min simulation',
    focusArea: 'Warning Signs & Emergency Escalation',
    imageUrl: '/src/assets/images/scenario_party_unwell_1795752731857.jpg',
    imageAlt: 'A caring friend checking on a drowsy, disoriented student seated on a living room couch at a student gathering',
    startNodeId: 'pu-1',
    nodes: {
      'pu-1': {
        id: 'pu-1',
        stepNumber: 1,
        totalSteps: 3,
        stageTitle: 'Disproportionate Impairment',
        timeStamp: '11:15 PM',
        narrative:
          'You spot your lab partner Maya slumped on the living room sofa. You arrived together an hour ago and know she only had one light drink—yet her head keeps nodding forward, she can’t unlock her phone, and she murmurs that her vision is doubling. An acquaintance you barely recognize says, "She’s just exhausted, I’ll walk her back to her dorm."',
        clues: [
          {
            id: 'clue-mismatch',
            label: 'Compare intake vs. symptoms',
            detail:
              'Severe slurring, double vision, or muscle weakness after 0–1 drinks signals acute medical distress or covert drugging rather than normal fatigue.',
            signalType: 'warning',
          },
          {
            id: 'clue-breathing',
            label: 'Check responsiveness & breathing',
            detail:
              'Maya responds slowly when you say her name, her skin feels clammy, and her breathing is slower than usual.',
            signalType: 'warning',
          },
          {
            id: 'clue-amnesty',
            label: 'Recall campus policy',
            detail:
              'Medical Amnesty protects students who call for emergency medical help from campus alcohol or substance disciplinary penalties.',
            signalType: 'context',
          },
        ],
        choices: [
          {
            id: 'pu-1-a',
            label: 'Step in warmly, say "Maya is staying with me," and move her to a well-lit spot with another trusted friend.',
            rationaleHint: 'Interrupt isolation immediately',
            rating: 'strong',
            outcomeNarrative:
              'You kneel at Maya’s eye level, hold her hand, and tell the acquaintance clearly, "Thanks, we came together so I’m handling it." You wave over your mutual friend Devon so Maya has two people watching her.',
            coachingNote:
              'Clear, non-argumentative ownership ("We came together, I’ve got her") shuts down isolation attempts quickly without needing an argument.',
            awarenessDelta: 34,
            interventionDelta: 35,
            urgencyDelta: 30,
            nextNodeId: 'pu-2',
          },
          {
            id: 'pu-1-b',
            label: 'Let the acquaintance walk her home since they claim they live in the same dorm.',
            rationaleHint: 'Defer to acquaintance',
            rating: 'risky',
            outcomeNarrative:
              'Allowing a heavily disoriented classmate to leave with someone unverified removes all medical oversight and places Maya at extreme vulnerability.',
            coachingNote:
              'Never hand off a suddenly impaired person to an unverified acquaintance—even if they seem polite or claim to live nearby.',
            awarenessDelta: 8,
            interventionDelta: 5,
            urgencyDelta: 8,
            nextNodeId: 'pu-2',
          },
          {
            id: 'pu-1-c',
            label: 'Give Maya strong black coffee and tell her to wait twenty minutes to sober up.',
            rationaleHint: 'Wait-and-see with caffeine',
            rating: 'cautious',
            outcomeNarrative:
              'Coffee cannot reverse sedatives or alcohol, and forcing fluids when someone has impaired swallowing risks choking while delaying needed care.',
            coachingNote:
              'Caffeine does not neutralize depressants. Focus on airway safety, staying with the person, and monitoring breathing.',
            awarenessDelta: 16,
            interventionDelta: 15,
            urgencyDelta: 12,
            nextNodeId: 'pu-2',
          },
        ],
        defaultNextNodeId: 'pu-2',
      },
      'pu-2': {
        id: 'pu-2',
        stepNumber: 2,
        totalSteps: 3,
        stageTitle: 'Escalating Medical Signs',
        timeStamp: '11:22 PM',
        narrative:
          'Within minutes, Maya stops answering full sentences and begins drifting in and out of consciousness. Her friend worries out loud: "Wait—if we call 911 or Campus Safety, won’t we get written up by the university?"',
        clues: [
          {
            id: 'clue-airway',
            label: 'Check posture & airway risk',
            detail:
              'Lying flat on the back while semi-conscious creates a high risk of airway obstruction if vomiting occurs.',
            signalType: 'warning',
          },
          {
            id: 'clue-window',
            label: 'Toxicology timing window',
            detail:
              'Early ER evaluation stabilizes breathing and preserves the narrow testing window if Maya chooses toxicology screening later.',
            signalType: 'context',
          },
        ],
        choices: [
          {
            id: 'pu-2-a',
            label: 'Call 911 immediately, place Maya on her side in the recovery position, and reassure Devon about Medical Amnesty.',
            rationaleHint: 'Airway + 911 + Amnesty',
            rating: 'strong',
            outcomeNarrative:
              'You roll Maya gently onto her side with her top knee bent forward and head tilted slightly to keep her airway clear. You call 911, state her symptoms clearly, and stay beside her until paramedics arrive.',
            coachingNote:
              'Semi-consciousness plus slow breathing is a true medical emergency. Placing someone in the recovery position and calling 911 immediately is the gold-standard response.',
            awarenessDelta: 34,
            interventionDelta: 34,
            urgencyDelta: 35,
            nextNodeId: 'pu-3',
          },
          {
            id: 'pu-2-b',
            label: 'Put Maya in a rideshare back to her dorm alone so nobody gets in trouble.',
            rationaleHint: 'Avoid calling EMS',
            rating: 'risky',
            outcomeNarrative:
              'A rideshare driver is not equipped to manage a deteriorating airway or respiratory depression. Delaying emergency care puts Maya’s life at risk.',
            coachingNote:
              'Fear of disciplinary trouble is the #1 barrier to calling 911—and exactly why university Medical Amnesty laws exist. Always prioritize breathing and consciousness over worry.',
            awarenessDelta: 10,
            interventionDelta: 8,
            urgencyDelta: 5,
            nextNodeId: 'pu-3',
          },
        ],
        defaultNextNodeId: 'pu-3',
      },
      'pu-3': {
        id: 'pu-3',
        stepNumber: 3,
        totalSteps: 3,
        stageTitle: 'Simulation Complete',
        timeStamp: '11:32 PM',
        narrative:
          'You completed Unusually Unwell at a Party. Review how your choices impacted airway safety, bystander protection, and emergency response speed.',
        clues: [],
        choices: [],
        isTerminal: true,
        summaryTakeaway:
          'When symptoms far exceed what someone consumed, treat it as a medical event: prevent isolation, use the side recovery position, and call 911 under Medical Amnesty.',
      },
    },
  },
  {
    id: 'study-capsule',
    shortTitle: 'Unmarked Study Pill',
    title: 'The Late-Night Study Aid',
    subtitle: 'During finals week, an acquaintance offers an unmarked pill promising "clean focus" with zero prescription.',
    setting: 'Main Library Quiet Floor · 1:20 AM',
    durationLabel: '3 min simulation',
    focusArea: 'Counterfeit Pill Risks & Peer Support',
    imageUrl: '/src/assets/images/scenario_study_capsule_1795752730699.jpg',
    imageAlt: 'A quiet late-night university library desk with textbooks, a green banker lamp, and an unmarked silver tablet blister packet',
    startNodeId: 'sc-1',
    nodes: {
      'sc-1': {
        id: 'sc-1',
        stepNumber: 1,
        totalSteps: 3,
        stageTitle: 'Finals Pressure & Unverified Pills',
        timeStamp: '1:20 AM',
        narrative:
          'It’s 1:20 AM before a morning exam. Your study group partner Jordan is exhausted and stressed. A student from another table leans over and slides two unmarked pressed tablets across the wood: "Leftover study focus pills from my cousin—works way better than coffee, totally safe." Jordan hesitates and asks what you think.',
        clues: [
          {
            id: 'clue-counterfeit',
            label: 'Examine pill appearance',
            detail:
              'Pressed pills obtained outside a licensed pharmacy can look identical to prescriptions while containing unpredictable stimulants, sedatives, or synthetic opioids like fentanyl.',
            signalType: 'warning',
          },
          {
            id: 'clue-naloxone',
            label: 'Check campus harm-reduction access',
            detail:
              'Campus Health and residence desks stock free naloxone (Narcan) and fentanyl test strips—no questions asked.',
            signalType: 'context',
          },
        ],
        choices: [
          {
            id: 'sc-1-a',
            label: 'Decline calmly for both of you and suggest a 20-minute break, water, and focused review of high-yield notes.',
            rationaleHint: 'Supportive refusal + reset',
            rating: 'strong',
            outcomeNarrative:
              'You tell the acquaintance, "Appreciate it, we’re good without pills," and say to Jordan, "Let’s take a ten-minute walk and drill the top five formulas—one unverified pill isn’t worth an ER night before an exam." Jordan exhales and agrees.',
            coachingNote:
              'Offering a calm, face-saving off-ramp breaks the pressure loop immediately without lecturing your friend.',
            awarenessDelta: 35,
            interventionDelta: 34,
            urgencyDelta: 32,
            nextNodeId: 'sc-2',
          },
          {
            id: 'sc-1-b',
            label: 'Suggest splitting one tablet in half first to "test how strong it is."',
            rationaleHint: 'Micro-dosing unknown pill',
            rating: 'risky',
            outcomeNarrative:
              'Counterfeit pressed tablets do not mix active compounds evenly (the "chocolate chip cookie effect"), so one half can contain a lethal hotspot while the other contains none.',
            coachingNote:
              'Splitting an unverified pressed pill does not make it safe. Active adulterants are often unevenly distributed inside counterfeit tablets.',
            awarenessDelta: 10,
            interventionDelta: 8,
            urgencyDelta: 10,
            nextNodeId: 'sc-2',
          },
          {
            id: 'sc-1-c',
            label: 'Say "Do whatever you want, I’m putting my headphones back on."',
            rationaleHint: 'Stay silent',
            rating: 'cautious',
            outcomeNarrative:
              'Staying quiet leaves Jordan making a high-risk decision under peak exhaustion and social pressure.',
            coachingNote:
              'Even a single calm sentence from a peer dramatically lowers the chance a stressed student takes an unverified substance.',
            awarenessDelta: 18,
            interventionDelta: 12,
            urgencyDelta: 16,
            nextNodeId: 'sc-2',
          },
        ],
        defaultNextNodeId: 'sc-2',
      },
      'sc-2': {
        id: 'sc-2',
        stepNumber: 2,
        totalSteps: 3,
        stageTitle: 'Knowing the Overdose Signal',
        timeStamp: '1:45 AM',
        narrative:
          'Walking past the lounge twenty minutes later, you notice the student who offered the tablets slumped motionless at a booth with shallow, irregular gasping breaths and bluish lips.',
        clues: [
          {
            id: 'clue-triad',
            label: 'Recognize opioid emergency signs',
            detail:
              'Unresponsiveness, slow or gurgling breathing, and blue/gray lips or fingernails indicate possible opioid overdose—every second counts.',
            signalType: 'warning',
          },
          {
            id: 'clue-desk',
            label: 'Locate library emergency kit',
            detail:
              'The 24-hour library circulation desk 40 feet away holds an AED and nasal naloxone (Narcan) rescue kit.',
            signalType: 'context',
          },
        ],
        choices: [
          {
            id: 'sc-2-a',
            label: 'Call 911 immediately, send Jordan to grab the desk naloxone kit, and check breathing/responsiveness.',
            rationaleHint: '911 + Naloxone + Delegate',
            rating: 'strong',
            outcomeNarrative:
              'You dial 911 on speakerphone while Jordan sprints to the library desk for nasal naloxone and alerts staff. Naloxone is safe even if opioids aren’t involved, and paramedics arrive within minutes.',
            coachingNote:
              'Delegating ("Jordan, grab the Narcan at the desk") while calling 911 cuts response time in half. Naloxone causes no harm if the emergency turns out not to be opioid-related.',
            awarenessDelta: 34,
            interventionDelta: 35,
            urgencyDelta: 35,
            nextNodeId: 'sc-3',
          },
          {
            id: 'sc-2-b',
            label: 'Assume they just pulled an all-nighter and let them keep sleeping.',
            rationaleHint: 'Mistake for sleep',
            rating: 'risky',
            outcomeNarrative:
              'Shallow gasping breaths and bluish lips are never normal sleep—they signal oxygen deprivation requiring immediate emergency care.',
            coachingNote:
              'Always check responsiveness ("Hey, can you hear me?" + firm shoulder tap) when someone looks unusually slumped with slow or odd breathing.',
            awarenessDelta: 8,
            interventionDelta: 6,
            urgencyDelta: 5,
            nextNodeId: 'sc-3',
          },
        ],
        defaultNextNodeId: 'sc-3',
      },
      'sc-3': {
        id: 'sc-3',
        stepNumber: 3,
        totalSteps: 3,
        stageTitle: 'Simulation Complete',
        timeStamp: '1:58 AM',
        narrative:
          'You completed The Late-Night Study Aid. Counterfeit pressed pills are a growing form of covert exposure on campuses—knowing refusal tactics and naloxone response protects everyone around you.',
        clues: [],
        choices: [],
        isTerminal: true,
        summaryTakeaway:
          'Only pills dispensed directly from a licensed pharmacy can be verified. If someone has slow gasping breaths or blue lips, call 911 and administer naloxone immediately.',
      },
    },
  },
];

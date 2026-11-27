export type EmergencyTriageId = 'unresponsive' | 'suspected-spiking' | 'feeling-unwell';
export type CampusZoneId = 'main-quad' | 'north-halls' | 'student-union' | 'off-campus-west';

export interface EmergencyProtocol {
  id: EmergencyTriageId;
  shortLabel: string;
  headline: string;
  urgencyLevel: 'critical' | 'urgent' | 'precaution';
  urgencyText: string;
  primaryNumber: string;
  primaryCallLabel: string;
  immediateSteps: {
    step: number;
    title: string;
    detail: string;
  }[];
  whatToTellResponders: string[];
}

export interface CampusZoneInfo {
  id: CampusZoneId;
  name: string;
  nearestBlueLight: string;
  campusSafetyEta: string;
  campusHealthRoute: string;
  nearestHospital: {
    name: string;
    address: string;
    distance: string;
    erEntrance: string;
    phone: string;
    capabilities: string;
  };
}

export interface EmergencyDirectoryEntry {
  id: string;
  name: string;
  phone: string;
  availability: string;
  note: string;
  priority: 'emergency' | 'campus' | 'support';
}

export const EMERGENCY_PROTOCOLS: Record<EmergencyTriageId, EmergencyProtocol> = {
  unresponsive: {
    id: 'unresponsive',
    shortLabel: 'Unresponsive or Trouble Breathing',
    headline: 'Call 911 Immediately — Protect Their Airway',
    urgencyLevel: 'critical',
    urgencyText: 'CRITICAL EMERGENCY · CALL 911 NOW',
    primaryNumber: '911',
    primaryCallLabel: 'Call 911 Emergency EMS',
    immediateSteps: [
      {
        step: 1,
        title: 'Dial 911 on Speakerphone',
        detail:
          'Give the exact building, room number, or street address. State clearly if the person is unresponsive, breathing slowly, or turning pale/blue.',
      },
      {
        step: 2,
        title: 'Place in the Side Recovery Position',
        detail:
          'Roll them gently onto their side, bend their top knee forward so they cannot roll onto their stomach, and tilt their chin slightly to keep the airway open.',
      },
      {
        step: 3,
        title: 'Use Naloxone (Narcan) if Available',
        detail:
          'If breathing is slow, gasping, or absent, administer nasal naloxone. It causes zero harm if opioids are not involved and can reverse an accidental overdose within minutes.',
      },
      {
        step: 4,
        title: 'Stay Until Paramedics Arrive',
        detail:
          'Do not leave them alone, do not force liquids or caffeine, and keep them warm with a jacket. Campus Medical Amnesty protects students who call for medical aid.',
      },
    ],
    whatToTellResponders: [
      'Exact time symptoms started and how fast they worsened',
      'What the person drank or ate, and whether a drink was left unattended',
      'Any known allergies, prescriptions, or naloxone already given',
    ],
  },
  'suspected-spiking': {
    id: 'suspected-spiking',
    shortLabel: 'Suspected Drink Spiking (Awake)',
    headline: 'Stay Together & Seek Prompt Medical Evaluation',
    urgencyLevel: 'urgent',
    urgencyText: 'URGENT CARE · DO NOT LEAVE ALONE',
    primaryNumber: '555-0199',
    primaryCallLabel: 'Call 24/7 Campus Safety Dispatch',
    immediateSteps: [
      {
        step: 1,
        title: 'Stop Drinking & Never Leave Them Alone',
        detail:
          'Move to a calm, well-lit area with trusted friends or staff. Do not let an unfamiliar acquaintance escort them home.',
      },
      {
        step: 2,
        title: 'Call Campus Safety or Go to the ER',
        detail:
          'Symptoms from sedatives can escalate rapidly over 30–60 minutes. Request a medical escort to Campus Health Urgent Care or St. Jude University Medical Center ER.',
      },
      {
        step: 3,
        title: 'Request Specific Toxicology Screening Early',
        detail:
          'Tell clinicians you suspect covert drug exposure. Substances like GHB can clear from urine in 6–12 hours and require specialized testing beyond standard screens.',
      },
      {
        step: 4,
        title: 'Preserve Evidence Only If Safe',
        detail:
          'If you can safely cover and keep the remaining cup without confronting anyone, inform venue management or campus safety—but personal health always comes first.',
      },
    ],
    whatToTellResponders: [
      'Estimated time of consumption (critical for toxicology window)',
      'Mismatch between alcohol consumed and level of dizziness or slurring',
      'Whether any nausea, double vision, or memory gaps have started',
    ],
  },
  'feeling-unwell': {
    id: 'feeling-unwell',
    shortLabel: 'I Feel Suddenly Dizzy or Unsafe',
    headline: 'Alert a Trusted Person Right Now Before Moving',
    urgencyLevel: 'precaution',
    urgencyText: 'IMMEDIATE SAFETY · GET SUPPORT NOW',
    primaryNumber: '555-0199',
    primaryCallLabel: 'Call 24/7 Campus Safety Escort',
    immediateSteps: [
      {
        step: 1,
        title: 'Tell a Friend, Host, or Staff Member Immediately',
        detail:
          'Do not walk home alone or head to a secluded restroom alone. Say clearly: "I suddenly feel very dizzy—please stay with me right now."',
      },
      {
        step: 2,
        title: 'Share Your Live Location & Send a Quick Alert',
        detail:
          'Use the pre-written text template below to alert a trusted friend or roommate before your focus or coordination drops.',
      },
      {
        step: 3,
        title: 'Sit Down in a Well-Lit Public Spot',
        detail:
          'Sit with your back supported near an entrance, bartender, RA desk, or event host while waiting for a trusted ride or Campus Safety escort.',
      },
      {
        step: 4,
        title: 'Escalate to Medical Care If Symptoms Worsen',
        detail:
          'If dizziness, blurred vision, or heavy limbs deepen over 10–15 minutes, call 911 or go directly to the ER for monitoring and confidential care.',
      },
    ],
    whatToTellResponders: [
      'Your exact current building or street cross-streets',
      'What you are feeling right now (dizziness, nausea, sudden drowsiness)',
      'Who you are currently sitting with so responders can find you quickly',
    ],
  },
};

export const CAMPUS_ZONES: Record<CampusZoneId, CampusZoneInfo> = {
  'main-quad': {
    id: 'main-quad',
    name: 'Main Quad & Library',
    nearestBlueLight: 'Blue-Light Kiosk #04 — Library South Plaza (60 ft)',
    campusSafetyEta: '2–3 min patrol response',
    campusHealthRoute: 'Wellness Center East Wing — 4 min walk across Main Lawn',
    nearestHospital: {
      name: 'St. Jude University Medical Center — Emergency Dept',
      address: '420 Oak Avenue, North Entrance',
      distance: '0.6 miles (4 min ambulance / 11 min walk)',
      erEntrance: '24/7 Emergency & SANE Triage via Oak Ave Ground Canopy',
      phone: '(555) 014-8800',
      capabilities: '24/7 Toxicology · Confidential Care · Free Campus Shuttle Drop-Off',
    },
  },
  'north-halls': {
    id: 'north-halls',
    name: 'North Residence Halls',
    nearestBlueLight: 'Blue-Light Kiosk #11 — Maple Hall Courtyard (45 ft)',
    campusSafetyEta: '2 min patrol response · RA on Duty at Desk',
    campusHealthRoute: 'Wellness Center — 6 min walk or free SafeRide van (3 min)',
    nearestHospital: {
      name: 'St. Jude University Medical Center — Emergency Dept',
      address: '420 Oak Avenue, North Entrance',
      distance: '0.4 miles (3 min ambulance / 7 min walk)',
      erEntrance: '24/7 Emergency & SANE Triage via Oak Ave Ground Canopy',
      phone: '(555) 014-8800',
      capabilities: '24/7 Toxicology · Confidential Care · Naloxone Restock',
    },
  },
  'student-union': {
    id: 'student-union',
    name: 'Student Union & Commons',
    nearestBlueLight: 'Blue-Light Kiosk #02 — Union West Steps (30 ft)',
    campusSafetyEta: '1–2 min response (Stationed in Union Concourse)',
    campusHealthRoute: 'Wellness Center — 2 min covered walkway via Level 1',
    nearestHospital: {
      name: 'St. Jude University Medical Center — Emergency Dept',
      address: '420 Oak Avenue, North Entrance',
      distance: '0.7 miles (4 min ambulance)',
      erEntrance: '24/7 Emergency & SANE Triage via Oak Ave Ground Canopy',
      phone: '(555) 014-8800',
      capabilities: '24/7 Toxicology · Confidential Care · Direct Campus Dispatch Link',
    },
  },
  'off-campus-west': {
    id: 'off-campus-west',
    name: 'Off-Campus West District',
    nearestBlueLight: 'Blue-Light Kiosk #19 — Cedar & 4th Bus Shelter (120 ft)',
    campusSafetyEta: '4–5 min joint municipal + Campus Safety response',
    campusHealthRoute: 'SafeRide Van Pickup at Cedar Ave (dial 555-0188)',
    nearestHospital: {
      name: 'Mercy General Community ER (Westside)',
      address: '1180 Westbridge Blvd',
      distance: '0.9 miles (5 min ambulance)',
      erEntrance: '24/7 Trauma & Acute Care Entrance on Westbridge Blvd',
      phone: '(555) 016-3200',
      capabilities: '24/7 Emergency Care · Specialized Toxicology Screening',
    },
  },
};

export const EMERGENCY_DIRECTORY: EmergencyDirectoryEntry[] = [
  {
    id: 'ems-911',
    name: 'Emergency Medical Services (EMS)',
    phone: '911',
    availability: '24/7 Immediate Dispatch',
    note: 'Use for unconsciousness, slow breathing, chest pain, or severe disorientation.',
    priority: 'emergency',
  },
  {
    id: 'campus-safety',
    name: 'Campus Safety & SafeRide Dispatch',
    phone: '(555) 019-9900',
    availability: '24/7 Campus Response & Free Escort',
    note: 'Provides immediate on-campus medical response, naloxone, and safe rides.',
    priority: 'campus',
  },
  {
    id: 'poison-control',
    name: 'Poison Control Center',
    phone: '1-800-222-1222',
    availability: '24/7 Free & Confidential Nurse/Toxicologist',
    note: 'Expert guidance on suspected drug interactions, symptoms, and testing.',
    priority: 'support',
  },
  {
    id: 'campus-health',
    name: 'Campus Health & Confidential Care',
    phone: '(555) 014-2100',
    availability: 'Daily 7 AM – 11 PM · On-Call Nurse 24/7',
    note: 'Confidential medical follow-up, toxicology referrals, and counseling.',
    priority: 'campus',
  },
  {
    id: 'crisis-988',
    name: '988 Suicide & Crisis Lifeline / SAMHSA',
    phone: '988  /  1-800-662-4357',
    availability: '24/7 Free, Confidential Call or Text',
    note: 'Emotional support, trauma guidance, and substance-related support without judgment.',
    priority: 'support',
  },
];

export const MEDICAL_AMNESTY_SUMMARY = {
  title: 'University Medical Amnesty Protection',
  body: 'Calling 911 or Campus Safety for yourself or a peer experiencing a suspected drug or alcohol emergency protects callers and the affected student from university conduct sanctions for underage drinking or substance possession. Health and life always come before policy enforcement.',
};

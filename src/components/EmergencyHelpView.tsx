import { useState } from 'react';
import {
  AlertOctagon,
  Building2,
  Check,
  Copy,
  MapPin,
  PhoneCall,
  QrCode,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import {
  EMERGENCY_DIRECTORY,
  EMERGENCY_PROTOCOLS,
  MEDICAL_AMNESTY_SUMMARY,
  type CampusZoneId,
  type EmergencyTriageId,
} from '../data/emergency';
import { getEmergencyPlan } from '../utils/kioskLogic';

interface EmergencyHelpViewProps {
  selectedZone: CampusZoneId;
  onSelectZone: (zone: CampusZoneId) => void;
  onOpenTakeawayQr: () => void;
}

const TRIAGE_OPTIONS: { id: EmergencyTriageId; label: string }[] = [
  { id: 'unresponsive', label: 'Unresponsive or Trouble Breathing' },
  { id: 'suspected-spiking', label: 'Suspected Drink Spiking (Awake)' },
  { id: 'feeling-unwell', label: 'I Feel Suddenly Dizzy or Unsafe' },
];

const ZONE_OPTIONS: { id: CampusZoneId; label: string }[] = [
  { id: 'main-quad', label: 'Main Quad & Library' },
  { id: 'north-halls', label: 'North Residence Halls' },
  { id: 'student-union', label: 'Student Union & Commons' },
  { id: 'off-campus-west', label: 'Off-Campus West District' },
];

export function EmergencyHelpView({
  selectedZone,
  onSelectZone,
  onOpenTakeawayQr,
}: EmergencyHelpViewProps) {
  const [triageId, setTriageId] = useState<EmergencyTriageId>('unresponsive');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { protocol, zone } = getEmergencyPlan(triageId, selectedZone);
  const checkInSms = `Hey, I suddenly feel very dizzy and unsafe near ${zone.name}. Please stay on the phone with me or meet me right now.`;

  function handleCopy(id: string, value: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  }

  return (
    <section aria-labelledby="emergency-heading" className="space-y-6">
      {/* Grounding Header & Immediate Triage Selector */}
      <div className="kiosk-surface rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Immediate Emergency Guidance · Confidential &amp; Protected by Medical Amnesty</span>
            </p>
            <h1
              id="emergency-heading"
              className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-stone-900 leading-tight [text-wrap:balance]"
            >
              Get Help Right Now
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              Take a breath—choose what’s happening below and we’ll show the clearest next steps,
              who to call, and the closest emergency room or campus safety point.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenTakeawayQr}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-teal-900 bg-teal-50/90 border border-teal-200 hover:bg-teal-100 rounded-xl transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
            <span>Send Contacts to Phone (QR)</span>
          </button>
        </div>

        {/* Triage Situation Tabs */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-stone-700">1. What is happening right now?</p>
          <div role="tablist" aria-label="Select emergency situation" className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {TRIAGE_OPTIONS.map((option) => {
              const isSelected = option.id === triageId;
              const proto = EMERGENCY_PROTOCOLS[option.id];
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setTriageId(option.id)}
                  className={`text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? proto.urgencyLevel === 'critical'
                        ? 'bg-rose-50/90 border-rose-400 text-rose-950 shadow-xs'
                        : 'bg-teal-50/90 border-teal-600 text-teal-950 shadow-xs'
                      : 'bg-[#FBFBF9] border-stone-200 text-stone-800 hover:bg-white hover:border-stone-300 hover:-translate-y-0.5'
                  }`}
                >
                  <p className="text-sm font-semibold">{option.label}</p>
                  <p className="text-xs text-stone-600 mt-1">{proto.urgencyText}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split: Action Protocol + Nearest Hospital & Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Step-by-Step Action Protocol */}
        <div className="lg:col-span-7 space-y-5">
          <div className="kiosk-surface rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200/80">
              <div>
                <p
                  className={`text-xs font-semibold ${
                    protocol.urgencyLevel === 'critical' ? 'text-rose-700' : 'text-amber-800'
                  }`}
                >
                  {protocol.urgencyText}
                </p>
                <h2 className="font-display text-xl font-bold text-stone-900 mt-0.5">
                  {protocol.headline}
                </h2>
              </div>

              <a
                href={`tel:${protocol.primaryNumber.replace(/[^0-9+]/g, '')}`}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0 ${
                  protocol.urgencyLevel === 'critical'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-teal-700 hover:bg-teal-800'
                }`}
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                <span>
                  {protocol.primaryCallLabel} ({protocol.primaryNumber})
                </span>
              </a>
            </div>

            {/* Numbered Protocol Steps */}
            <ol className="space-y-3.5">
              {protocol.immediateSteps.map((step) => (
                <li
                  key={step.step}
                  className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#FBFBF9] border border-stone-200/75"
                >
                  <span className="w-7 h-7 rounded-full bg-stone-900 text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {step.step}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-stone-900">{step.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            {/* What to tell responders */}
            <div className="pt-4 border-t border-stone-200/80 space-y-2">
              <h3 className="text-xs font-semibold text-stone-800">Helpful details to share with 911 or clinicians</h3>
              <ul className="space-y-1.5 text-sm text-stone-700 list-disc pl-5">
                {protocol.whatToTellResponders.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            {/* Quick SMS Alert Template */}
            <div className="p-4 rounded-xl bg-teal-50/45 border border-teal-200/80 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-900">
                  <MessageSquare className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>Quick "Check On Me" Text Template</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('sms-template', checkInSms)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-900 bg-white border border-stone-300 hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'sms-template' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-stone-700 font-mono leading-relaxed">{checkInSms}</p>
            </div>
          </div>

          {/* Medical Amnesty Reassurance */}
          <div className="bg-teal-50/80 border border-teal-200 rounded-2xl p-5 flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-teal-800 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-teal-950">{MEDICAL_AMNESTY_SUMMARY.title}</h3>
              <p className="text-xs sm:text-sm text-teal-900/90 leading-relaxed">
                {MEDICAL_AMNESTY_SUMMARY.body}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Campus Zone Locator + Nearest Hospital ER + Directory */}
        <div className="lg:col-span-5 space-y-5">
          {/* Campus Zone Selector + Nearest Hospital */}
          <div className="kiosk-surface rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="campus-zone-select"
                className="flex items-center gap-1.5 text-xs font-semibold text-stone-800"
              >
                <MapPin className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>2. Your Campus Location (Updates Nearest ER &amp; Help Point)</span>
              </label>
              <select
                id="campus-zone-select"
                value={selectedZone}
                onChange={(e) => onSelectZone(e.target.value as CampusZoneId)}
                className="w-full rounded-xl border border-stone-300 bg-[#FBFBF9] px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:bg-white focus:border-teal-700"
              >
                {ZONE_OPTIONS.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 pt-3 border-t border-stone-200/80">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-rose-700">Nearest Emergency Room</p>
                  <p className="text-sm font-semibold text-stone-900">{zone.nearestHospital.name}</p>
                  <p className="text-xs text-stone-700">
                    {zone.nearestHospital.address} · {zone.nearestHospital.distance}
                  </p>
                  <p className="text-xs text-stone-600">{zone.nearestHospital.erEntrance}</p>
                  <p className="text-xs font-mono text-stone-800 pt-1 tabular-nums">
                    ER Desk: {zone.nearestHospital.phone}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 space-y-2 text-xs text-stone-700">
                <p>
                  <strong className="font-semibold text-stone-900">Nearest Blue-Light Phone: </strong>
                  {zone.nearestBlueLight}
                </p>
                <p>
                  <strong className="font-semibold text-stone-900">Campus Safety Response: </strong>
                  {zone.campusSafetyEta}
                </p>
                <p>
                  <strong className="font-semibold text-stone-900">Campus Health Route: </strong>
                  {zone.campusHealthRoute}
                </p>
              </div>
            </div>
          </div>

          {/* Direct Emergency & Support Contacts */}
          <div className="kiosk-surface rounded-2xl p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-stone-900">
              Campus &amp; 24/7 Support Directory
            </h3>

            <div className="divide-y divide-stone-100">
              {EMERGENCY_DIRECTORY.map((entry) => (
                <div key={entry.id} className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-semibold text-stone-900">{entry.name}</p>
                    <p className="text-xs font-mono font-semibold text-teal-800 tabular-nums">
                      {entry.phone}
                    </p>
                    <p className="text-xs text-stone-600">{entry.availability}</p>
                    <p className="text-xs text-stone-500 leading-relaxed">{entry.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.id, entry.phone)}
                    aria-label={`Copy phone number for ${entry.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-[#FBFBF9] border border-stone-200 hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === entry.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

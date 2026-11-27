import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  EyeOff,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  EMERGENCY_DIRECTORY,
  type CampusZoneId,
} from '../data/emergency';

interface DiscreetPocketCardProps {
  zoneId: CampusZoneId;
  onExitToKiosk?: () => void;
}

export function DiscreetPocketCard({ zoneId, onExitToKiosk }: DiscreetPocketCardProps) {
  const [isDisguised, setIsDisguised] = useState<boolean>(false);
  const zone = CAMPUS_ZONES[zoneId] ?? CAMPUS_ZONES['main-quad'];

  if (isDisguised) {
    return (
      <div className="min-h-screen bg-[#F6F8FA] py-6 px-4 flex justify-center">
        <main className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-5 space-y-5 self-start">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-700" aria-hidden="true" />
              <h1 className="font-display text-base font-bold text-slate-900">
                Campus Loop Shuttle &amp; Study Hours
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setIsDisguised(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Return
            </button>
          </div>

          <div className="space-y-3 text-xs text-slate-700">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-900">North Loop Bus (Route A)</span>
              <span className="font-mono tabular-nums">Every 12 min</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-900">Main Library Quiet Floor</span>
              <span className="font-mono tabular-nums">Open 24 Hours</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-900">Student Union Dining</span>
              <span className="font-mono tabular-nums">7:00 AM – 11:00 PM</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
              <span className="font-semibold text-slate-900">Evening SafeRide Shuttle</span>
              <span className="font-mono tabular-nums">8:00 PM – 3:00 AM</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FA] py-6 px-4 flex justify-center">
      <main className="w-full max-w-md bg-white border border-slate-200 rounded-xl overflow-hidden self-start">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-medium text-teal-800">Campus Wellness Pocket Card</p>
            <h1 className="font-display text-lg font-bold text-slate-900">Quick Safety Reference</h1>
          </div>
          <button
            type="button"
            onClick={() => setIsDisguised(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Disguise Screen</span>
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Quick Emergency Call */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href="tel:911"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Call 911 EMS</span>
            </a>
            <a
              href="tel:5550199900"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Campus Safety</span>
            </a>
          </div>

          {/* Nearest ER */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs">
            <p className="font-semibold text-slate-900">Nearest ER ({zone.name})</p>
            <p className="text-slate-800 font-medium">{zone.nearestHospital.name}</p>
            <p className="text-slate-600">
              {zone.nearestHospital.address} · {zone.nearestHospital.distance}
            </p>
            <p className="font-mono text-slate-700 tabular-nums">{zone.nearestHospital.phone}</p>
          </div>

          {/* 30-Second Checklist */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-slate-900">Immediate Steps If Exposure Is Suspected</h2>
            <ol className="space-y-1.5 text-xs text-slate-700 list-decimal pl-4 leading-relaxed">
              <li>Stay with the person—never let an impaired friend leave alone or with a stranger.</li>
              <li>If drowsy or semi-conscious, place them on their side (recovery position) and call 911.</li>
              <li>Ask ER staff for specialized toxicology screening quickly (GHB clears in 6–12 hrs).</li>
              <li>Medical Amnesty protects callers from university conduct penalties.</li>
            </ol>
          </div>

          {/* Additional Numbers */}
          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
            {EMERGENCY_DIRECTORY.slice(2).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2">
                <span className="text-slate-700">{entry.name}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                  {entry.phone}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
              No tracking · Saved locally
            </span>
            {onExitToKiosk && (
              <button
                type="button"
                onClick={onExitToKiosk}
                className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Kiosk</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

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
      <div className="min-h-screen kiosk-canvas py-6 px-4 flex justify-center">
        <main className="w-full max-w-md kiosk-surface rounded-2xl p-5 space-y-5 self-start">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200/80">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-stone-700" aria-hidden="true" />
              <h1 className="font-display text-base font-bold text-stone-900">
                Campus Loop Shuttle &amp; Study Hours
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setIsDisguised(false)}
              className="text-xs font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              Return
            </button>
          </div>

          <div className="space-y-2.5 text-xs text-stone-700">
            <div className="p-3.5 rounded-xl bg-[#FBFBF9] border border-stone-200 flex justify-between">
              <span className="font-semibold text-stone-900">North Loop Bus (Route A)</span>
              <span className="font-mono tabular-nums">Every 12 min</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FBFBF9] border border-stone-200 flex justify-between">
              <span className="font-semibold text-stone-900">Main Library Quiet Floor</span>
              <span className="font-mono tabular-nums">Open 24 Hours</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FBFBF9] border border-stone-200 flex justify-between">
              <span className="font-semibold text-stone-900">Student Union Dining</span>
              <span className="font-mono tabular-nums">7:00 AM – 11:00 PM</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FBFBF9] border border-stone-200 flex justify-between">
              <span className="font-semibold text-stone-900">Evening SafeRide Shuttle</span>
              <span className="font-mono tabular-nums">8:00 PM – 3:00 AM</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen kiosk-canvas py-6 px-4 flex justify-center">
      <main className="w-full max-w-md kiosk-surface rounded-2xl overflow-hidden self-start">
        <div className="px-5 py-4 border-b border-stone-200/80 flex items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-medium text-teal-800">Campus Wellness Pocket Card</p>
            <h1 className="font-display text-lg font-bold text-stone-900">Quick Safety Reference</h1>
          </div>
          <button
            type="button"
            onClick={() => setIsDisguised(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Disguise Screen</span>
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href="tel:911"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Call 911 EMS</span>
            </a>
            <a
              href="tel:5550199900"
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl shadow-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Campus Safety</span>
            </a>
          </div>

          <div className="p-4 rounded-xl bg-[#FBFBF9] border border-stone-200 space-y-1 text-xs">
            <p className="font-semibold text-stone-900">Nearest ER ({zone.name})</p>
            <p className="text-stone-800 font-medium">{zone.nearestHospital.name}</p>
            <p className="text-stone-600">
              {zone.nearestHospital.address} · {zone.nearestHospital.distance}
            </p>
            <p className="font-mono text-stone-700 tabular-nums">{zone.nearestHospital.phone}</p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-stone-900">Immediate Steps If Exposure Is Suspected</h2>
            <ol className="space-y-1.5 text-xs text-stone-700 list-decimal pl-4 leading-relaxed">
              <li>Stay with the person—never let an impaired friend leave alone or with a stranger.</li>
              <li>If drowsy or semi-conscious, place them on their side (recovery position) and call 911.</li>
              <li>Ask ER staff for specialized toxicology screening quickly (GHB clears in 6–12 hrs).</li>
              <li>Medical Amnesty protects callers from university conduct penalties.</li>
            </ol>
          </div>

          <div className="pt-3 border-t border-stone-200/80 space-y-2 text-xs">
            {EMERGENCY_DIRECTORY.slice(2).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2">
                <span className="text-stone-700">{entry.name}</span>
                <span className="font-mono font-semibold text-stone-900 tabular-nums shrink-0">
                  {entry.phone}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between gap-2 text-xs text-stone-500">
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

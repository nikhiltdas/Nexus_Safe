import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Eye,
  Shield,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { CAMPUS_ZONES, type CampusZoneId } from '../data/emergency';
import {
  buildDiscreetTakeawayUrl,
  buildEmergencyVCard,
} from '../utils/kioskLogic';

interface TakeawayQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedZone: CampusZoneId;
  onPreviewDiscreetCard: () => void;
  onWipeKioskSession: () => void;
}

type QrPayloadMode = 'web-card' | 'vcard';

export function TakeawayQrModal({
  isOpen,
  onClose,
  selectedZone,
  onPreviewDiscreetCard,
  onWipeKioskSession,
}: TakeawayQrModalProps) {
  const [mode, setMode] = useState<QrPayloadMode>('web-card');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://nexus-safe.campus.edu';
  const zoneInfo = CAMPUS_ZONES[selectedZone];
  const discreetUrl = buildDiscreetTakeawayUrl(origin, selectedZone);
  const vcardString = buildEmergencyVCard(zoneInfo);
  const payload = mode === 'web-card' ? discreetUrl : vcardString;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [isOpen, payload]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleCopyLink() {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(discreetUrl).catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 id="qr-modal-title" className="font-display text-lg font-bold text-slate-900">
              Discreet Mobile Takeaway
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close discreet QR takeaway dialog"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            Scan with your phone camera to take emergency numbers, nearest hospital directions, and a
            30-second red-flag checklist privately. The pocket card includes a 1-tap screen disguise so
            it blends in on your phone.
          </p>

          {/* Payload mode switcher */}
          <div
            role="tablist"
            aria-label="Select QR takeaway format"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'web-card'}
              onClick={() => setMode('web-card')}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'web-card'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Discreet Pocket Card Link
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'vcard'}
              onClick={() => setMode('vcard')}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'vcard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Offline Emergency Contact (vCard)
            </button>
          </div>

          {/* QR Frame */}
          <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-[184px] h-[184px] bg-white border border-slate-200 rounded-lg p-2 flex items-center justify-center shrink-0">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={
                    mode === 'web-card'
                      ? 'Scannable QR code opening the discreet mobile safety card'
                      : 'Scannable QR code saving campus emergency contacts offline'
                  }
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-500">Generating QR...</span>
              )}
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>
                  {mode === 'web-card'
                    ? 'Opens as "Campus Transit & Wellness"'
                    : 'Saves directly to Phone Contacts'}
                </span>
              </p>
              <p className="leading-relaxed">
                Pre-set for <strong className="text-slate-900">{zoneInfo.name}</strong> ({zoneInfo.nearestHospital.name}).
              </p>
              <ul className="space-y-1 text-slate-600 list-disc pl-4">
                <li>Zero app install or sign-in required</li>
                <li>Includes 911, Campus Safety &amp; Poison Control</li>
                <li>1-tap "Disguise Screen" built into the card</li>
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPreviewDiscreetCard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Preview Mobile Card</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onWipeKioskSession();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wipe Kiosk Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

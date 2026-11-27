import { PhoneCall } from 'lucide-react';

export type KioskTab = 'simulator' | 'learn' | 'assistant' | 'impact' | 'help';

interface TopBarProps {
  activeTab: KioskTab;
  onSelectTab: (tab: KioskTab) => void;
}

const NAV_ITEMS: { id: Exclude<KioskTab, 'help'>; label: string }[] = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'learn', label: 'Learn' },
  { id: 'assistant', label: 'Ask AI' },
  { id: 'impact', label: 'Impact' },
];

export function TopBar({ activeTab, onSelectTab }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/88 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('simulator')}
          className="font-display text-lg font-bold tracking-tight text-stone-900 hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          NEXUS <span className="text-teal-700">SAFE</span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary kiosk navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-teal-800 font-semibold'
                    : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2.5px] rounded-full bg-teal-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary emergency CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('help')}
            aria-current={activeTab === 'help' ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'help'
                ? 'bg-rose-700 text-white shadow-sm ring-2 ring-rose-200'
                : 'bg-rose-600 text-white hover:bg-rose-700 shadow-xs hover:shadow-sm active:scale-[0.98]'
            }`}
          >
            <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Get Help Now</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row — stays well under 15% of mobile viewport */}
      <nav
        aria-label="Mobile kiosk navigation"
        className="md:hidden border-t border-stone-100 bg-white/95 px-3 py-1.5 flex items-center justify-between gap-1 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-teal-50 text-teal-900 font-semibold'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

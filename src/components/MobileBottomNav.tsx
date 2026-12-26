import { useEffect, useState } from 'react';
import { Cake, Clock, Compass, Euro } from 'lucide-react';

const MOBILE_TABS = [
  { id: 'dschungeltour', href: '#dschungeltour', label: 'Dschungel', icon: Compass },
  { id: 'preise', href: '#preise', label: 'Preise', icon: Euro },
  { id: 'geburtstage', href: '#geburtstage', label: 'Feiern', icon: Cake },
  { id: 'oeffnungszeiten', href: '#oeffnungszeiten', label: 'Zeiten', icon: Clock },
] as const;

export function MobileBottomNav() {
  const [activeId, setActiveId] = useState<string>('dschungeltour');

  useEffect(() => {
    const sections = MOBILE_TABS.map((tab) => document.getElementById(tab.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Mobile Schnellnavigation"
      data-testid="mobile-bottom-nav"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[60px] bg-[#FAFBF8]/95 backdrop-blur-md border-t border-[#102A1E]/12 px-2"
    >
      <div className="grid grid-cols-4 h-full max-w-md mx-auto">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeId === tab.id;
          return (
            <a
              key={tab.id}
              href={tab.href}
              onClick={() => setActiveId(tab.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33] ${
                isActive ? 'text-[#144A33] font-bold' : 'text-[#485E53] font-medium'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

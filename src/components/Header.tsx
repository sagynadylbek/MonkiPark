import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#dschungeltour', label: 'Dschungeltour' },
  { href: '#preise', label: 'Preise' },
  { href: '#geburtstage', label: 'Geburtstage' },
  { href: '#oeffnungszeiten', label: 'Öffnungszeiten' },
  { href: '#infos', label: 'Infos & FAQ' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFBF8]/95 backdrop-blur-md border-b border-[#102A1E]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Brand */}
        <a
          href="#top"
          className="min-h-[44px] inline-flex items-center font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#144A33] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144A33] rounded-sm"
        >
          Monki Park
        </a>

        {/* Desktop navigation */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#354E42]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#E59A08] hover:text-[#102A1E] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144A33] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Primary CTA & mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/booking.html"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
          >
            Geburtstag buchen
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-[#102A1E] hover:bg-[#EFF3EC] active:bg-[#E1E9DD] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-[#FAFBF8] border-b border-[#102A1E]/10 px-4 pt-2 pb-5 shadow-lg"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3 flex items-center text-base font-medium text-[#102A1E] rounded-xl hover:bg-[#EFF3EC] active:bg-[#E1E9DD] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 pt-3 border-t border-[#102A1E]/10 grid grid-cols-1 gap-2.5">
              <a
                href="/booking.html"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[48px] inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] transition-colors"
              >
                Geburtstag online buchen
              </a>
              <a
                href="tel:+4313301891"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
                <span>+43 1 330 18 91 anrufen</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

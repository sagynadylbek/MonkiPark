import { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, LogIn, LogOut, Menu, Phone, X } from 'lucide-react';

export type BookingPortalTab = 'buchen' | 'bereiche' | 'meine-buchungen';

interface BookingHeaderProps {
  activeTab: BookingPortalTab;
  onTabChange: (tab: BookingPortalTab) => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  signingIn: boolean;
}

export function BookingHeader({
  activeTab,
  onTabChange,
  user,
  authReady,
  onSignIn,
  onSignOut,
  signingIn,
}: BookingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: BookingPortalTab; label: string }[] = [
    { id: 'buchen', label: 'Termin buchen' },
    { id: 'bereiche', label: 'Tischbereiche' },
    { id: 'meine-buchungen', label: 'Meine Buchungen' },
  ];

  const handleSelectTab = (tab: BookingPortalTab) => {
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFBF8]/95 backdrop-blur-md border-b border-[#102A1E]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Brand */}
        <a
          href="/booking.html"
          onClick={(e) => {
            e.preventDefault();
            handleSelectTab('buchen');
          }}
          className="min-h-[44px] inline-flex items-center font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#144A33] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144A33] rounded-sm"
        >
          Monki Park Buchung
        </a>

        {/* Desktop navigation */}
        <nav
          aria-label="Buchungsportal Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#354E42]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144A33] rounded-sm ${
                  isActive
                    ? 'border-[#E59A08] text-[#102A1E] font-semibold'
                    : 'border-transparent hover:border-[#E59A08] hover:text-[#102A1E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <a
            href="/"
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#144A33] hover:text-[#102A1E] transition-colors duration-150 inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144A33] rounded-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Zur Homepage</span>
          </a>
        </nav>

        {/* Auth action & mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {authReady && user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="hidden sm:inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
            >
              <span className="max-w-[130px] truncate">{user.displayName || user.email}</span>
              <LogOut className="w-4 h-4 text-[#144A33] shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="hidden sm:inline-flex items-center justify-center gap-2 min-h-[40px] px-5 py-2 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{signingIn ? 'Anmelden…' : 'Anmelden'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="booking-mobile-drawer"
            aria-label={mobileMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-[#102A1E] hover:bg-[#EFF3EC] active:bg-[#E1E9DD] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="booking-mobile-drawer"
          className="md:hidden bg-[#FAFBF8] border-b border-[#102A1E]/10 px-4 pt-2 pb-5 shadow-lg"
        >
          <nav aria-label="Mobile Buchungsnavigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
                className={`min-h-[44px] px-3 flex items-center text-left text-base rounded-xl transition-colors ${
                  activeTab === item.id
                    ? 'bg-[#EFF3EC] text-[#144A33] font-bold'
                    : 'text-[#102A1E] font-medium hover:bg-[#EFF3EC]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <a
              href="/"
              className="min-h-[44px] px-3 flex items-center gap-2 text-base font-medium text-[#354E42] rounded-xl hover:bg-[#EFF3EC] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
              <span>Zurück zur Monki-Park-Homepage</span>
            </a>

            <div className="mt-3 pt-3 border-t border-[#102A1E]/10 grid grid-cols-1 gap-2.5">
              {authReady && user ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors"
                >
                  <LogOut className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
                  <span>Abmelden ({user.displayName || user.email})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSignIn();
                    setMobileMenuOpen(false);
                  }}
                  disabled={signingIn}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] transition-colors"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{signingIn ? 'Anmelden…' : 'Mit Google anmelden'}</span>
                </button>
              )}

              <a
                href="tel:+4313301891"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#102A1E] bg-white border border-[#102A1E]/15 rounded-xl hover:bg-[#EFF3EC] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
                <span>Fragen? +43 1 330 18 91</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

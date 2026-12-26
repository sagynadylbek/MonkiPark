import { FormEvent, useState } from 'react';
import { Check, X } from 'lucide-react';
import { LEGAL_DOCUMENTS } from '../data/monkiData';
import { validateEmailAddress } from '../utils/parkLogic';

type LegalKey = 'impressum' | 'datenschutz' | 'agb';

export function ContactFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [activeLegal, setActiveLegal] = useState<LegalKey | null>(null);

  const handleNewsletterSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!validateEmailAddress(newsletterEmail)) {
      setNewsletterError('Bitte gib eine gültige E-Mail-Adresse ein.');
      return;
    }
    setNewsletterError('');
    setNewsletterSubscribed(true);
  };

  return (
    <>
      <section
        id="kontakt"
        aria-labelledby="kontakt-heading"
        className="scroll-mt-16 py-12 sm:py-16 lg:py-20 bg-[#EFF3EC] border-t border-[#102A1E]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Location & Arrival details */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-sm font-medium text-[#144A33]">06. Kontakt &amp; Anfahrt</p>
                <h2
                  id="kontakt-heading"
                  className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#102A1E] text-balance"
                >
                  Direkt in der Millennium City – im 5. Stock.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                <div>
                  <p className="text-xs font-semibold text-[#485E53]">Adresse</p>
                  <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#102A1E]">
                    Monki Park · Millennium City
                  </p>
                  <p className="text-sm text-[#354E42]">
                    Entertainment-Bereich, 5. Stock
                    <br />
                    Handelskai 94–96, 1200 Wien
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#485E53]">Telefon &amp; E-Mail</p>
                  <div className="mt-1 flex flex-col items-start">
                    <a
                      href="tel:+4313301891"
                      className="min-h-[44px] inline-flex items-center text-base font-semibold text-[#102A1E] hover:text-[#144A33] underline decoration-[#102A1E]/20 underline-offset-4 tabular-nums"
                    >
                      +43 1 330 18 91
                    </a>
                    <a
                      href="mailto:info@monkipark.at"
                      className="min-h-[44px] inline-flex items-center text-sm font-medium text-[#354E42] hover:text-[#144A33] underline decoration-[#102A1E]/20 underline-offset-4"
                    >
                      info@monkipark.at
                    </a>
                  </div>
                  <p className="mt-0.5 text-xs text-[#485E53]">
                    Telefonisch erreichbar während der Öffnungszeiten
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#485E53]">Öffentliche Anreise</p>
                  <p className="mt-1.5 text-sm text-[#354E42]">
                    U6 &amp; S-Bahn Station <strong className="text-[#102A1E]">Handelskai</strong>{' '}
                    (S1, S2, S3, S4, S7, S45) sowie Bus 5A, 11A, 11B – trockenen Fußes direkt ins
                    Center.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#485E53]">Auto &amp; Parken</p>
                  <p className="mt-1.5 text-sm text-[#354E42]">
                    Parkhaus der Millennium City{' '}
                    <strong className="text-[#102A1E]">P2 (Einfahrt Handelskai 94)</strong>: 3
                    Stunden gratis parken.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Newsletter signup */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-[#102A1E]/10 p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-[#102A1E]">
                Monki Park Newsletter
              </h3>
              <p className="mt-2 text-sm text-[#354E42] leading-relaxed">
                Bleib informiert über Ferienspecials, Sonder-Öffnungszeiten und Familienevents in der
                Millennium City.
              </p>

              {newsletterSubscribed ? (
                <div
                  data-testid="newsletter-success"
                  className="mt-5 p-4 rounded-xl bg-[#EFF3EC] flex items-start gap-3 text-sm text-[#102A1E]"
                >
                  <Check className="w-5 h-5 text-[#144A33] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Erfolgreich vorgemerkt!</p>
                    <p className="text-xs text-[#354E42] mt-0.5">
                      Wir senden Neuigkeiten an {newsletterEmail}.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="mt-5 space-y-3">
                  <div>
                    <label htmlFor="newsletter-email" className="sr-only">
                      E-Mail-Adresse für den Newsletter
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      autoComplete="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError('');
                      }}
                      placeholder="deine.email@beispiel.at"
                      aria-invalid={Boolean(newsletterError)}
                      className="w-full min-h-[48px] sm:min-h-[44px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] placeholder:text-[#485E53]/60 focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                    />
                    {newsletterError && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                        {newsletterError}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[48px] py-3 px-5 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] active:scale-[0.99] transition-all whitespace-nowrap"
                  >
                    Zum Newsletter anmelden
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer with clearance above mobile bottom nav */}
      <footer className="bg-[#FAFBF8] border-t border-[#102A1E]/10 pt-9 pb-24 md:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6">
          <div>
            <p className="font-display text-lg font-extrabold text-[#144A33]">Monki Park</p>
            <p className="mt-1 text-xs text-[#485E53]">
              Millennium City, 5. Stock · Handelskai 94–96, 1200 Wien · © {new Date().getFullYear()}{' '}
              Monki Park Wien
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm font-medium text-[#485E53]">
            <a
              href="/booking.html"
              className="min-h-[44px] inline-flex items-center font-semibold text-[#144A33] hover:text-[#102A1E] transition-colors whitespace-nowrap"
            >
              Geburtstag online buchen
            </a>
            <button
              type="button"
              onClick={() => setActiveLegal('agb')}
              className="min-h-[44px] inline-flex items-center hover:text-[#102A1E] transition-colors whitespace-nowrap"
            >
              AGB &amp; Hausordnung
            </button>
            <button
              type="button"
              onClick={() => setActiveLegal('datenschutz')}
              className="min-h-[44px] inline-flex items-center hover:text-[#102A1E] transition-colors whitespace-nowrap"
            >
              Datenschutzerklärung
            </button>
            <button
              type="button"
              onClick={() => setActiveLegal('impressum')}
              className="min-h-[44px] inline-flex items-center hover:text-[#102A1E] transition-colors whitespace-nowrap"
            >
              Impressum
            </button>
          </div>
        </div>
      </footer>

      {/* Accessible Legal Info Modal */}
      {activeLegal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2017]/60 backdrop-blur-xs"
          onClick={() => setActiveLegal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="legal-modal-title"
                  className="font-display text-2xl font-extrabold text-[#102A1E]"
                >
                  {LEGAL_DOCUMENTS[activeLegal].title}
                </h3>
                <p className="mt-1 text-xs text-[#485E53]">
                  {LEGAL_DOCUMENTS[activeLegal].subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLegal(null)}
                aria-label="Fenster schließen"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#485E53] hover:text-[#102A1E] hover:bg-[#EFF3EC] transition-colors shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#354E42]">
              {LEGAL_DOCUMENTS[activeLegal].paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegal(null)}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] transition-colors"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

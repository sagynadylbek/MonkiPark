import { ArrowRight } from 'lucide-react';
import { PARK_IMAGES } from '../data/monkiData';
import { getOpeningHoursForDate } from '../utils/parkLogic';
import { ParkImage } from './ParkImage';

export function HeroSection() {
  // Format local current date as YYYY-MM-DD for live opening-hours display
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const todayHours = getOpeningHoursForDate(todayIso, false);

  return (
    <section id="top" className="scroll-mt-16 pt-4 pb-10 sm:pt-8 sm:pb-12 lg:pt-12 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-1 lg:py-4">
            <div>
              <p className="text-xs sm:text-sm font-medium text-[#485E53] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="whitespace-nowrap">Millennium City, 5. Stock</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">U6 Handelskai</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span className="hidden sm:inline whitespace-nowrap">364 Tage im Jahr</span>
              </p>

              <h1 className="mt-3 sm:mt-5 font-display text-[clamp(2.1rem,4.1vw,3.65rem)] font-extrabold leading-[1.06] tracking-tight text-[#102A1E] text-balance">
                Wiens 1. Premium Indoor-Spielplatz.
              </h1>

              <p className="mt-3.5 sm:mt-5 text-[15px] sm:text-lg leading-relaxed text-[#354E42] max-w-xl">
                Spielen ist pure Freude – und man lässt den Alltag hinter sich. Entdeckt
                Österreichs ersten Indoor-Hochseilklettergarten, E-Go-Karts, einen geschützten
                Kleinkindbereich und unsere entspannte Eltern-Lounge.
              </p>

              <div className="mt-5 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-x-5 sm:gap-y-3">
                <a
                  href="#preise"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
                >
                  <span>Preise berechnen</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#geburtstage"
                  className="min-h-[44px] inline-flex items-center justify-center px-3 py-2.5 text-sm sm:text-base font-semibold text-[#144A33] hover:text-[#102A1E] underline decoration-[#E59A08] decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33] rounded-lg"
                >
                  Geburtstagspaket € 140
                </a>
              </div>
            </div>

            <div className="hidden lg:block mt-10 pt-6 border-t border-[#102A1E]/10 text-xs sm:text-sm text-[#485E53] space-y-1.5">
              <p>
                <strong className="font-semibold text-[#102A1E]">Sockenpflicht</strong> im
                gesamten Spielbereich · Aus Hygiene-Gründen keine Kinderwägen auf dem Teppich.
              </p>
              <p>Bezahlung bequem in bar oder mit Bankomatkarte · 3 Stunden gratis parken (P2).</p>
            </div>
          </div>

          <div className="lg:col-span-7 relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#E1E9DD] aspect-[16/10] sm:aspect-auto sm:min-h-[420px] lg:min-h-[500px]">
            <ParkImage
              src={PARK_IMAGES.hero}
              alt="Sonnendurchfluteter Kletterdschungel im Monki Park Wien mit Holztürmen, Hängebrücken, Rutsche und tropischem Pflanzenambiente."
              fallbackTitle="Monki Park Dschungelwelt in der Millennium City"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2017]/90 via-[#0B2017]/45 to-transparent p-4 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
              <div className="text-white">
                <p className="text-xs font-medium text-[#FDF3D7]/90">
                  Spaß &amp; Action bei jedem Wetter
                </p>
                <p className="mt-0.5 sm:mt-1 font-display text-base sm:text-xl font-bold tracking-tight leading-snug">
                  Hochseilklettergarten, E-Carts &amp; Dschungelwelt
                </p>
              </div>
              <a
                href="#dschungeltour"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#102A1E] bg-[#F2B01E] rounded-xl hover:bg-[#E59A08] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 self-start sm:self-end"
              >
                <span>Zur Dschungeltour</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Full-width 2x2 (mobile) / 4-column (desktop) practical info strip */}
        <div className="mt-5 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 border border-[#102A1E]/10 rounded-2xl bg-white overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-r border-[#102A1E]/10 lg:border-b-0">
            <p className="text-[11px] sm:text-xs font-medium text-[#485E53]">Heute im Park</p>
            <p className="mt-1 sm:mt-1.5 font-display text-base sm:text-lg font-bold text-[#102A1E] tabular-nums">
              {todayHours.hoursText}
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#485E53] leading-snug">
              {todayHours.label}
            </p>
          </div>

          <div className="p-4 sm:p-6 border-b border-[#102A1E]/10 lg:border-b-0 lg:border-r">
            <p className="text-[11px] sm:text-xs font-medium text-[#485E53]">Eintritt ab</p>
            <p className="mt-1 sm:mt-1.5 font-display text-base sm:text-lg font-bold text-[#102A1E] tabular-nums">
              € 5,50 <span className="text-xs sm:text-sm font-normal text-[#485E53]">Abend</span>
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#485E53] leading-snug">
              Tages-, 1-Std.- &amp; Abendtarife
            </p>
          </div>

          <div className="p-4 sm:p-6 border-r border-[#102A1E]/10">
            <p className="text-[11px] sm:text-xs font-medium text-[#485E53]">Ohne Eltern ab 8 J.</p>
            <p className="mt-1 sm:mt-1.5 font-display text-base sm:text-lg font-bold text-[#102A1E] leading-snug">
              Alleine spielen
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#485E53] leading-snug">
              Mit Haftungsübernahme
            </p>
          </div>

          <div className="p-4 sm:p-6">
            <p className="text-[11px] sm:text-xs font-medium text-[#485E53]">Anfahrt &amp; Parken</p>
            <p className="mt-1 sm:mt-1.5 font-display text-base sm:text-lg font-bold text-[#102A1E] leading-snug">
              3 Std. gratis
            </p>
            <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-[#485E53] leading-snug">
              Garage P2 · U6 Handelskai
            </p>
          </div>
        </div>

        {/* Mobile hygiene & payment note cleanly tucked below the 2x2 strip */}
        <p className="lg:hidden mt-4 text-xs leading-relaxed text-[#485E53]">
          <strong className="font-semibold text-[#102A1E]">Hinweis:</strong> Sockenpflicht im
          gesamten Spielbereich · Keine Kinderwägen auf dem Teppich · Bar &amp; Bankomat.
        </p>
      </div>
    </section>
  );
}

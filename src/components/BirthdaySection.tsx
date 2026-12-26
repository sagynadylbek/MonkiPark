import { useState } from 'react';
import { ArrowRight, Calendar, Check, ExternalLink, Minus, Plus } from 'lucide-react';
import { PARK_IMAGES } from '../data/monkiData';
import {
  BIRTHDAY_PRICING,
  CakeChoice,
  calculateBirthdayPrice,
  createEmptyMeals,
  formatEur,
  MealQuantities,
  PartyExtraChoice,
} from '../utils/parkLogic';
import { buildBookingPortalUrl, PARTY_ZONES, PartyZoneId } from '../utils/bookingLogic';
import { MealQuantitySelector } from './MealQuantitySelector';
import { ParkImage } from './ParkImage';

export function BirthdaySection() {
  const [childrenCount, setChildrenCount] = useState(6);
  const [adultsCount, setAdultsCount] = useState(2);
  const [cake, setCake] = useState<CakeChoice>('sacher');
  const [extra, setExtra] = useState<PartyExtraChoice>('ropes');
  const [meals, setMeals] = useState<MealQuantities>(() => createEmptyMeals());
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredZone, setPreferredZone] = useState<PartyZoneId>('dschungel');

  const pricing = calculateBirthdayPrice({
    childrenCount,
    adultsCount,
    cake,
    extra,
    meals,
  });

  const bookingPortalUrl = buildBookingPortalUrl({
    childrenCount,
    adultsCount,
    cake,
    extra,
    meals,
    date: preferredDate || undefined,
    zone: preferredZone,
  });

  return (
    <section
      id="geburtstage"
      aria-labelledby="geburtstage-heading"
      className="scroll-mt-16 py-12 sm:py-16 lg:py-24 bg-[#102A1E] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Left: Story, photo & package inclusions */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div>
              <p className="text-sm font-medium text-[#F2B01E] tracking-wide">
                03. Kindergeburtstag im Monki Park
              </p>
              <h2
                id="geburtstage-heading"
                className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white text-balance"
              >
                Feiern ohne Stress – Torte, Saft &amp; Abenteuer inklusive.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/80">
                Unser beliebtes Geburtstagspaket ab{' '}
                <strong className="font-semibold text-white tabular-nums">€ 140,00</strong> deckt
                alles ab, was Kinderaugen strahlen lässt. Konfiguriert euer Wunschpaket und prüft
                direkt freie Termine in unserem Online-Buchungsportal.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#144A33]">
              <ParkImage
                src={PARK_IMAGES.birthday}
                alt="Festlich gedeckter Geburtstagstisch im Monki Park mit Sachertorte, Erdbeertorte, Saftkrügen und fröhlichen Kindern."
                fallbackTitle="Geburtstagspaket im Monki Park"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pt-2 border-t border-white/15">
              <h3 className="font-display text-lg font-bold text-white">
                Im Basispaket (€ 140,00) enthalten:
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-white/85">
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#F2B01E] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Tageseintritt für <strong className="text-white">6 Kinder &amp; 2 Erwachsene</strong>{' '}
                    (jedes weitere Kind +€ 19,00 · Erwachsener +€ 4,50)
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#F2B01E] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Frische <strong className="text-white">Geburtstagstorte</strong> nach Wahl
                    (Sachertorte oder Erdbeertorte) &amp; ½ l Saft pro Kind
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#F2B01E] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Wahlweise <strong className="text-white">1 Runde im Hochseilklettergarten</strong>{' '}
                    (ab 1,20 m) oder <strong className="text-white">1 E-Cart Jeton</strong> pro Kind
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-[#F2B01E] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    Optional zubuchbares warmes Geburtstagsessen (
                    {formatEur(BIRTHDAY_PRICING.warmMealPerChild)} pro Portion, frei wählbare
                    Anzahl)
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Interactive Package Configurator connected to Standalone Booking Portal */}
          <div className="lg:col-span-7 rounded-3xl bg-white text-[#102A1E] p-6 sm:p-8 lg:p-10 space-y-6 sm:space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 pb-5 border-b border-[#102A1E]/10">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#102A1E]">
                  Geburtstagspaket zusammenstellen
                </h3>
                <p className="mt-1 text-sm text-[#485E53]">
                  Deine Auswahl wird direkt in unser Online-Buchungssystem übernommen.
                </p>
              </div>
              <div className="flex items-baseline justify-between sm:block sm:text-right pt-2 sm:pt-0">
                <p className="text-xs font-medium text-[#485E53]">Gesamtpreis</p>
                <p
                  data-testid="birthday-total-price"
                  className="font-display text-3xl font-extrabold text-[#144A33] tabular-nums whitespace-nowrap"
                >
                  {formatEur(pricing.total)}
                </p>
              </div>
            </div>

            {/* Guests steppers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div className="p-4 rounded-xl bg-[#FAFBF8] border border-[#102A1E]/10 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#102A1E]">Kinder</p>
                  <p className="text-xs text-[#485E53] tabular-nums">
                    6 inkl. · danach +{formatEur(BIRTHDAY_PRICING.extraChild)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChildrenCount((c) => Math.max(6, c - 1))}
                    disabled={childrenCount <= 6}
                    aria-label="Geburtstagskinder verringern"
                    className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 transition-colors"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="birthday-children-count"
                    className="w-7 text-center font-display font-bold text-base tabular-nums"
                  >
                    {childrenCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChildrenCount((c) => Math.min(20, c + 1))}
                    disabled={childrenCount >= 20}
                    aria-label="Geburtstagskinder erhöhen"
                    className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#FAFBF8] border border-[#102A1E]/10 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#102A1E]">Erwachsene</p>
                  <p className="text-xs text-[#485E53] tabular-nums">
                    2 inkl. · danach +{formatEur(BIRTHDAY_PRICING.extraAdult)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdultsCount((a) => Math.max(2, a - 1))}
                    disabled={adultsCount <= 2}
                    aria-label="Begleitpersonen verringern"
                    className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 transition-colors"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="birthday-adults-count"
                    className="w-7 text-center font-display font-bold text-base tabular-nums"
                  >
                    {adultsCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAdultsCount((a) => Math.min(10, a + 1))}
                    disabled={adultsCount >= 10}
                    aria-label="Begleitpersonen erhöhen"
                    className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Cake & Action Extra options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <fieldset>
                <legend className="text-xs font-semibold text-[#485E53] mb-2">
                  Geburtstagstorte (inklusive)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'sacher', label: 'Sachertorte' },
                      { id: 'strawberry', label: 'Erdbeertorte' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCake(opt.id)}
                      aria-pressed={cake === opt.id}
                      className={`min-h-[44px] px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                        cake === opt.id
                          ? 'bg-[#144A33] text-white border-[#144A33]'
                          : 'bg-white text-[#354E42] border-[#102A1E]/15 hover:bg-[#EFF3EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-semibold text-[#485E53] mb-2">
                  Action-Extra pro Kind (inklusive)
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'ropes', label: 'Klettergarten' },
                      { id: 'ecart', label: 'E-Cart Jeton' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExtra(opt.id)}
                      aria-pressed={extra === opt.id}
                      className={`min-h-[44px] px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                        extra === opt.id
                          ? 'bg-[#144A33] text-white border-[#144A33]'
                          : 'bg-white text-[#354E42] border-[#102A1E]/15 hover:bg-[#EFF3EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Warm meal quantities */}
            <MealQuantitySelector meals={meals} onChange={setMeals} testIdPrefix="home-meal" />

            {/* Preferred Zone & Date preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="birthday-zone"
                  className="block text-xs font-semibold text-[#485E53] mb-2"
                >
                  Bevorzugter Tischbereich
                </label>
                <select
                  id="birthday-zone"
                  value={preferredZone}
                  onChange={(e) => setPreferredZone(e.target.value as PartyZoneId)}
                  className="w-full min-h-[48px] sm:min-h-[44px] px-3.5 rounded-xl border border-[#102A1E]/15 bg-white text-base sm:text-sm text-[#102A1E] focus:outline-2 focus:outline-[#144A33]"
                >
                  {PARTY_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} (bis {zone.capacityMax} Kinder)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="preferred-date"
                  className="block text-xs font-semibold text-[#485E53] mb-2"
                >
                  Wunschdatum (optional)
                </label>
                <input
                  id="preferred-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full min-h-[48px] sm:min-h-[44px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                />
              </div>
            </div>

            {/* Price breakdown + Handoff CTA to External Booking Website */}
            <div className="pt-5 border-t border-[#102A1E]/10 space-y-4">
              <div className="text-xs text-[#485E53] space-y-0.5 tabular-nums">
                <p>
                  Basispaket {formatEur(pricing.basePrice)}
                  {pricing.extraChildrenCost > 0
                    ? ` + ${pricing.extraChildrenCount} Kinder (${formatEur(
                        pricing.extraChildrenCost
                      )})`
                    : ''}
                  {pricing.extraAdultsCost > 0
                    ? ` + ${pricing.extraAdultsCount} Erw. (${formatEur(
                        pricing.extraAdultsCost
                      )})`
                    : ''}
                  {pricing.mealCost > 0
                    ? ` + ${pricing.totalMealPortions}× Essen (${formatEur(pricing.mealCost)})`
                    : ''}
                </p>
                <p>
                  Entspricht ca. {formatEur(pricing.perChildEffective)} pro Kind · Live-Termine &amp;
                  sofortige Bestätigung im Buchungssystem
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href={bookingPortalUrl}
                  data-testid="open-booking-portal-cta"
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#102A1E] bg-[#F2B01E] rounded-xl hover:bg-[#E59A08] active:scale-[0.99] transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
                >
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Im Buchungsportal verbindlich reservieren</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href="/booking.html?tab=meine-buchungen"
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#144A33] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors whitespace-nowrap"
                >
                  <span>Meine Buchungen</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

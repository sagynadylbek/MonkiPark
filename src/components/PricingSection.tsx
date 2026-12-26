import { useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import {
  calculateVisitPrice,
  EXTRA_PRICES,
  formatEur,
  TARIFF_RATES,
  TariffType,
} from '../utils/parkLogic';

const TARIFF_LIST: TariffType[] = ['day', 'evening', 'hour'];

interface StepperRowProps {
  label: string;
  sublabel: string;
  unitPrice: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}

function StepperRow({
  label,
  sublabel,
  unitPrice,
  value,
  min = 0,
  max = 20,
  onChange,
}: StepperRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-[#102A1E]/8 last:border-b-0">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#102A1E]">{label}</p>
        <p className="text-xs text-[#485E53]">
          {sublabel} · <span className="tabular-nums font-medium text-[#144A33]">{unitPrice}</span>
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`${label} verringern`}
          className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 text-[#102A1E] hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 disabled:hover:bg-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>

        <span
          data-testid={`count-${label}`}
          className="w-8 text-center font-display text-base font-bold text-[#102A1E] tabular-nums"
        >
          {value}
        </span>

        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`${label} erhöhen`}
          className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-xl sm:rounded-lg border border-[#102A1E]/15 text-[#102A1E] hover:bg-[#EFF3EC] active:bg-[#E1E9DD] disabled:opacity-35 disabled:hover:bg-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

const MOBILE_AGE_ROWS = [
  {
    label: '1–3 Jahre',
    sublabel: 'mit e-card Nachweis',
    day: TARIFF_RATES.day.toddler,
    evening: TARIFF_RATES.evening.toddler,
    hour: TARIFF_RATES.hour.toddler,
  },
  {
    label: '4–20 Jahre',
    sublabel: 'Kinder & Jugendliche',
    day: TARIFF_RATES.day.child,
    evening: TARIFF_RATES.evening.child,
    hour: TARIFF_RATES.hour.child,
  },
  {
    label: 'Erwachsene',
    sublabel: 'ab 21 Jahren',
    day: TARIFF_RATES.day.adult,
    evening: TARIFF_RATES.evening.adult,
    hour: TARIFF_RATES.hour.adult,
  },
];

export function PricingSection() {
  const [tariff, setTariff] = useState<TariffType>('day');
  const [toddlers, setToddlers] = useState(0);
  const [children, setChildren] = useState(1);
  const [adults, setAdults] = useState(1);
  const [ropesTickets, setRopesTickets] = useState(0);
  const [ecartTokens, setEcartTokens] = useState(0);

  const activeRate = TARIFF_RATES[tariff];
  const result = calculateVisitPrice({
    tariff,
    toddlers,
    children,
    adults,
    ropesTickets,
    ecartTokens,
  });

  const handleReset = () => {
    setTariff('day');
    setToddlers(0);
    setChildren(1);
    setAdults(1);
    setRopesTickets(0);
    setEcartTokens(0);
  };

  return (
    <section
      id="preise"
      aria-labelledby="preise-heading"
      className="scroll-mt-16 py-12 sm:py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#144A33]">02. Eintritt &amp; Tarife</p>
          <h2
            id="preise-heading"
            className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#102A1E] text-balance"
          >
            Faire Preise für den ganzen Tag – und direkt vorab berechenbar.
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-[#354E42]">
            Alle regulären Eintritte beinhalten den Dschungel-Spielbereich, Kleinkindbereich,
            Trampoline und die Sport-Arena. Keine versteckten Gebühren.
          </p>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* Left: Official transparent rate table (desktop) + clean stacked rate cards (mobile) */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="rounded-2xl bg-white border border-[#102A1E]/10 overflow-hidden">
              <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#102A1E]/10">
                <h3 className="font-display text-lg font-bold text-[#102A1E]">
                  Eintrittspreise im Überblick
                </h3>
                <p className="text-xs text-[#485E53] mt-0.5">
                  Bezahlung vor Ort in bar oder mit Bankomatkarte
                </p>
              </div>

              {/* Mobile card layout: zero wrapped euro prices */}
              <div
                data-testid="mobile-pricing-cards"
                className="sm:hidden divide-y divide-[#102A1E]/10"
              >
                {MOBILE_AGE_ROWS.map((row) => (
                  <div key={row.label} className="p-5 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-base font-bold text-[#102A1E]">
                        {row.label}
                      </span>
                      <span className="text-xs text-[#485E53]">{row.sublabel}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="rounded-xl bg-[#FAFBF8] px-2.5 py-2">
                        <p className="text-[11px] text-[#485E53]">Tageskarte</p>
                        <p className="mt-0.5 text-sm font-bold text-[#102A1E] tabular-nums whitespace-nowrap">
                          {formatEur(row.day)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAFBF8] px-2.5 py-2">
                        <p className="text-[11px] text-[#485E53]">Ab 17:00</p>
                        <p className="mt-0.5 text-sm font-semibold text-[#354E42] tabular-nums whitespace-nowrap">
                          {formatEur(row.evening)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAFBF8] px-2.5 py-2">
                        <p className="text-[11px] text-[#485E53]">1 Std. Mo–Fr</p>
                        <p className="mt-0.5 text-sm font-semibold text-[#354E42] tabular-nums whitespace-nowrap">
                          {formatEur(row.hour)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet/Desktop structured table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#102A1E]/10 bg-[#FAFBF8] text-xs font-semibold text-[#485E53]">
                      <th className="py-3.5 pl-6 pr-3">Altersgruppe</th>
                      <th className="py-3.5 px-3 text-right whitespace-nowrap">Tageskarte</th>
                      <th className="py-3.5 px-3 text-right whitespace-nowrap">Abend (ab 17h)</th>
                      <th className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap">
                        1 Std. (Mo–Fr)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#102A1E]/8 text-sm">
                    {MOBILE_AGE_ROWS.map((row) => (
                      <tr key={row.label}>
                        <td className="py-4 pl-6 pr-3">
                          <span className="font-semibold text-[#102A1E]">{row.label}</span>
                          <span className="block text-xs text-[#485E53]">{row.sublabel}</span>
                        </td>
                        <td className="py-4 px-3 text-right font-semibold text-[#102A1E] tabular-nums whitespace-nowrap">
                          {formatEur(row.day)}
                        </td>
                        <td className="py-4 px-3 text-right text-[#354E42] tabular-nums whitespace-nowrap">
                          {formatEur(row.evening)}
                        </td>
                        <td className="py-4 pl-3 pr-6 text-right text-[#354E42] tabular-nums whitespace-nowrap">
                          {formatEur(row.hour)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Extras row */}
              <div className="px-5 sm:px-6 py-4 sm:py-5 bg-[#FAFBF8] border-t border-[#102A1E]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-[#485E53]">Hochseilklettergarten</p>
                  <p className="mt-0.5 text-sm font-bold text-[#102A1E] tabular-nums">
                    {formatEur(EXTRA_PRICES.ropesDayTicket)} Tagesticket
                  </p>
                  <p className="text-xs text-[#485E53]">Ab 1,20 m Größe · mit Turnschuhen</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#485E53]">E-Go-Karts Rennbahn</p>
                  <p className="mt-0.5 text-sm font-bold text-[#102A1E] tabular-nums">
                    {formatEur(EXTRA_PRICES.ecartToken)} pro Jeton
                  </p>
                  <p className="text-xs text-[#485E53]">Direkt an der Kassa oder am Automaten</p>
                </div>
              </div>
            </div>

            {/* Gutscheine concise note */}
            <div className="rounded-2xl bg-[#EFF3EC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#102A1E]">
                  Schenke Spielspaß mit Monki Gutscheinen
                </h3>
                <p className="mt-1 text-sm text-[#354E42]">
                  € 10 Gutscheine direkt an unserer Kassa erhältlich – oder sofort als
                  Online-Gutschein zum Ausdrucken (Print at Home).
                </p>
              </div>
              <a
                href="https://www.gutschein.software/fe/kunden/137"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#102A1E] bg-[#F2B01E] rounded-xl hover:bg-[#E59A08] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
              >
                Online-Gutschein
              </a>
            </div>
          </div>

          {/* Right: Interactive Family Visit Calculator */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#102A1E]/10 p-5 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#102A1E]">
                  Familien-Preisrechner
                </h3>
                <p className="mt-1 text-sm text-[#485E53]">
                  Wähle deinen Tarif und plane euer Budget in Sekunden.
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Rechner zurücksetzen"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#485E53] hover:text-[#102A1E] hover:bg-[#EFF3EC] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zurücksetzen</span>
              </button>
            </div>

            {/* Tariff switcher */}
            <div
              role="group"
              aria-label="Tarif auswählen"
              className="mt-5 grid grid-cols-3 gap-1.5 p-1 bg-[#EFF3EC] rounded-xl"
            >
              {TARIFF_LIST.map((id) => {
                const item = TARIFF_RATES[id];
                const isSelected = tariff === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTariff(id)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-2 sm:px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33] ${
                      isSelected
                        ? 'bg-white text-[#102A1E] shadow-xs'
                        : 'text-[#485E53] hover:text-[#102A1E]'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-[#485E53]">{activeRate.validNote}</p>

            {/* Visitor & extra steppers */}
            <div className="mt-4">
              <StepperRow
                label="Kleinkinder (1–3 J.)"
                sublabel="mit e-card"
                unitPrice={formatEur(activeRate.toddler)}
                value={toddlers}
                onChange={setToddlers}
              />
              <StepperRow
                label="Kinder & Jugendliche (4–20 J.)"
                sublabel="Regulärer Eintritt"
                unitPrice={formatEur(activeRate.child)}
                value={children}
                onChange={setChildren}
              />
              <StepperRow
                label="Erwachsene (ab 21 J.)"
                sublabel="Begleitpersonen"
                unitPrice={formatEur(activeRate.adult)}
                value={adults}
                onChange={setAdults}
              />
              <StepperRow
                label="Hochseilklettergarten"
                sublabel="Tagesticket ab 1,20 m"
                unitPrice={formatEur(EXTRA_PRICES.ropesDayTicket)}
                value={ropesTickets}
                onChange={setRopesTickets}
              />
              <StepperRow
                label="E-Go-Kart Jetons"
                sublabel="Pro Fahrt auf der Rennbahn"
                unitPrice={formatEur(EXTRA_PRICES.ecartToken)}
                value={ecartTokens}
                onChange={setEcartTokens}
              />
            </div>

            {/* Live summary footer */}
            <div className="mt-5 pt-5 border-t border-[#102A1E]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#485E53]">
                  Geschätzter Gesamtpreis ({result.totalVisitors}{' '}
                  {result.totalVisitors === 1 ? 'Person' : 'Personen'})
                </p>
                <p
                  data-testid="visit-total-price"
                  className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#102A1E] tabular-nums"
                >
                  {formatEur(result.total)}
                </p>
                {result.savingsVsDay > 0 && (
                  <p
                    data-testid="visit-savings"
                    className="mt-1 text-xs font-semibold text-[#144A33] tabular-nums"
                  >
                    Du sparst {formatEur(result.savingsVsDay)} gegenüber der Tageskarte.
                  </p>
                )}
              </div>

              <div className="text-xs text-[#485E53] flex sm:block gap-4 sm:text-right sm:space-y-0.5 tabular-nums">
                <p>Eintritt: {formatEur(result.admissionSubtotal)}</p>
                <p>Extras: {formatEur(result.extrasSubtotal)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

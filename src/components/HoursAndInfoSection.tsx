import { useState } from 'react';
import { ChevronDown, FileText } from 'lucide-react';
import { FAQ_ITEMS, REGULAR_HOURS, SPECIAL_HOURS } from '../data/monkiData';
import { getOpeningHoursForDate } from '../utils/parkLogic';

export function HoursAndInfoSection() {
  const [selectedDate, setSelectedDate] = useState('2026-12-24');
  const [isHolidayMode, setIsHolidayMode] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const dateHours = getOpeningHoursForDate(selectedDate, isHolidayMode);

  return (
    <section
      id="oeffnungszeiten"
      aria-labelledby="oeffnungszeiten-heading"
      className="scroll-mt-16 py-12 sm:py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 lg:space-y-24">
        {/* Part 1: Regular & Holiday Opening Hours + Date Checker */}
        <div>
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#144A33]">04. Öffnungszeiten &amp; Planung</p>
            <h2
              id="oeffnungszeiten-heading"
              className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#102A1E] text-balance"
            >
              An 364 Tagen im Jahr für euch da.
            </h2>
          </div>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Regular hours */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-[#102A1E]/10 p-5 sm:p-8 flex flex-col justify-between gap-7 sm:gap-8">
              <div>
                <h3 className="font-display text-xl font-bold text-[#102A1E]">
                  Reguläre Öffnungszeiten
                </h3>
                <div className="mt-4 sm:mt-5 divide-y divide-[#102A1E]/8">
                  {REGULAR_HOURS.map((row) => (
                    <div
                      key={row.days}
                      className="py-3.5 sm:py-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-sm sm:text-base leading-snug ${
                            row.highlight
                              ? 'font-bold text-[#144A33]'
                              : 'font-semibold text-[#102A1E]'
                          }`}
                        >
                          {row.days}
                        </p>
                        <p className="text-xs text-[#485E53]">{row.note}</p>
                      </div>
                      <p className="font-display text-sm sm:text-lg font-bold text-[#102A1E] tabular-nums whitespace-nowrap shrink-0">
                        {row.hours}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Visit-Day Checker */}
              <div className="pt-5 sm:pt-6 border-t border-[#102A1E]/10">
                <p className="text-xs font-semibold text-[#485E53]">
                  Besuchstag prüfen (inkl. Feiertage &amp; Schulferien)
                </p>
                <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <label htmlFor="visit-date-check" className="sr-only">
                      Datum für Öffnungszeiten prüfen
                    </label>
                    <input
                      id="visit-date-check"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full min-h-[48px] sm:min-h-[44px] px-3.5 rounded-xl border border-[#102A1E]/15 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:outline-2 focus:outline-[#144A33]"
                    />
                  </div>

                  <label className="min-h-[44px] inline-flex items-center gap-2.5 text-sm text-[#354E42] select-none cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isHolidayMode}
                      onChange={(e) => setIsHolidayMode(e.target.checked)}
                      className="w-5 h-5 accent-[#144A33] rounded"
                    />
                    <span className="whitespace-nowrap">Wiener Schulferien</span>
                  </label>
                </div>

                <div
                  data-testid="date-hours-result"
                  className="mt-3.5 p-4 rounded-xl bg-[#EFF3EC] flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-sm font-medium text-[#354E42]">{dateHours.label}</span>
                  <span
                    className={`font-display text-base font-bold tabular-nums whitespace-nowrap ${
                      dateHours.isOpen ? 'text-[#144A33]' : 'text-[#B42318]'
                    }`}
                  >
                    {dateHours.hoursText}
                  </span>
                </div>
              </div>
            </div>

            {/* Special Holiday Hours */}
            <div className="lg:col-span-5 rounded-2xl bg-[#EFF3EC] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-[#102A1E]">
                  Sonder-Öffnungszeiten
                </h3>
                <p className="mt-1 text-sm text-[#485E53]">
                  Weihnachten, Silvester &amp; Jahreswechsel
                </p>

                <table className="mt-5 w-full text-left border-collapse">
                  <tbody className="divide-y divide-[#102A1E]/10 text-sm">
                    {SPECIAL_HOURS.map((row) => (
                      <tr key={row.date}>
                        <td className="py-3.5 pr-3">
                          <span className="font-semibold text-[#102A1E] tabular-nums">
                            {row.date}
                          </span>
                          <span className="block text-xs text-[#485E53]">{row.label}</span>
                        </td>
                        <td
                          className={`py-3.5 text-right font-semibold tabular-nums ${
                            row.closed ? 'text-[#B42318]' : 'text-[#102A1E]'
                          }`}
                        >
                          {row.hours}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-6 pt-5 border-t border-[#102A1E]/10 text-xs text-[#485E53] leading-relaxed">
                Am 25.12. gönnt sich unser Team einen Ruhetag. An allen anderen 364 Tagen im Jahr
                freuen wir uns auf euren Besuch!
              </p>
            </div>
          </div>
        </div>

        {/* Part 2: Practical Family Services (Solo 8+, Groups, Exclusive Hire) */}
        <div
          id="infos"
          className="scroll-mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#102A1E]/10"
        >
          <article className="rounded-2xl bg-white border border-[#102A1E]/10 p-6 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs font-medium text-[#144A33]">Selbstständig ab 8 Jahren</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-[#102A1E]">
                Ohne Eltern im Park spielen
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#354E42]">
                Ab 8 Jahren dürfen Kinder auch alleine im Monki Park bleiben – ideal während ihr in
                der Millennium City einkauft. Einfach die Haftungsübernahme unterschrieben
                mitbringen oder vor Ort ausfüllen.
              </p>
            </div>
            <a
              href="https://www.monkipark.at/wp-content/uploads/2026/08/Einverstaendniserklaerung.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#144A33] hover:text-[#102A1E] underline decoration-[#E59A08] decoration-2 underline-offset-4"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Haftungsübernahme (PDF)</span>
            </a>
          </article>

          <article className="rounded-2xl bg-white border border-[#102A1E]/10 p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
            <div>
              <p className="text-xs font-medium text-[#144A33]">Schulen, Kindergärten &amp; Horte</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-[#102A1E]">
                Gruppenausflüge ab 10 Kindern
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#354E42]">
                Wetterunabhängiger Wandertag oder Ferienspiel-Ausflug: Für Kindergärten, Horte und
                Schulklassen bieten wir attraktive Gruppentarife und auf Wunsch eigene
                Vormittagstermine an.
              </p>
            </div>
            <a
              href="#kontakt"
              className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#144A33] hover:text-[#102A1E] underline decoration-[#E59A08] decoration-2 underline-offset-4"
            >
              Gruppentermin anfragen
            </a>
          </article>

          <article className="rounded-2xl bg-white border border-[#102A1E]/10 p-5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
            <div>
              <p className="text-xs font-medium text-[#144A33]">Geschlossene Gesellschaften</p>
              <h3 className="mt-1.5 font-display text-xl font-bold text-[#102A1E]">
                Exklusivmiete am Abend
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#354E42]">
                Den gesamten Monki Park ganz für euch allein: Für Firmen-Familienfeste,
                Vereinsfeiern oder große Jubiläen abends exklusiv buchbar – inklusive Betreuung im
                Hochseilklettergarten.
              </p>
            </div>
            <a
              href="#kontakt"
              className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#144A33] hover:text-[#102A1E] underline decoration-[#E59A08] decoration-2 underline-offset-4"
            >
              Exklusivmiete besprechen
            </a>
          </article>
        </div>

        {/* Part 3: Accessible FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-[#144A33]">05. Häufige Fragen</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102A1E] text-balance">
              Gut zu wissen vor eurem Besuch.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#354E42]">
              Alle wichtigen Infos zu Hygiene, Sockenpflicht, Parken und Aufsichtspflicht auf einen
              Blick.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#102A1E]/10 border-y border-[#102A1E]/10">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33] rounded-lg"
                  >
                    <span className="font-display text-base sm:text-lg font-bold text-[#102A1E]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#144A33] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="pb-5 pr-8 text-sm sm:text-[15px] leading-relaxed text-[#354E42]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

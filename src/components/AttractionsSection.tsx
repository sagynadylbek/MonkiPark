import { useState } from 'react';
import { ATTRACTIONS } from '../data/monkiData';
import { AgeFilter, filterAttractions } from '../utils/parkLogic';
import { ParkImage } from './ParkImage';

const FILTER_OPTIONS: { id: AgeFilter; label: string }[] = [
  { id: 'all', label: 'Alle Bereiche' },
  { id: 'toddlers', label: 'Kleinkinder 1–3 J.' },
  { id: 'kids', label: 'Kids 4–7 J.' },
  { id: 'adventurers', label: 'Abenteurer ab 8 J.' },
  { id: 'parents', label: 'Eltern & Pause' },
];

export function AttractionsSection() {
  const [activeFilter, setActiveFilter] = useState<AgeFilter>('all');
  const visibleAttractions = filterAttractions(ATTRACTIONS, activeFilter);

  return (
    <section
      id="dschungeltour"
      aria-labelledby="dschungeltour-heading"
      className="scroll-mt-16 py-12 sm:py-16 lg:py-24 bg-[#EFF3EC]/65 border-y border-[#102A1E]/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header + single-row interactive age filter */}
        <div className="flex flex-col gap-5 sm:gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#144A33]">01. Dschungeltour</p>
            <h2
              id="dschungeltour-heading"
              className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#102A1E] text-balance"
            >
              Spielwelten für jedes Alter – vom Krabbelbereich bis in die Baumkronen.
            </h2>
          </div>

          {/* Interactive segmented filter bar */}
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            <div
              role="group"
              aria-label="Bereiche nach Alter filtern"
              className="inline-flex items-center gap-1.5 p-1.5 bg-white border border-[#102A1E]/10 rounded-xl"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setActiveFilter(option.id)}
                    aria-pressed={isActive}
                    className={`min-h-[44px] sm:min-h-[38px] px-4 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#144A33] ${
                      isActive
                        ? 'bg-[#144A33] text-white'
                        : 'text-[#354E42] hover:text-[#102A1E] hover:bg-[#EFF3EC]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Asymmetric bento grid */}
        <div
          data-testid="attractions-grid"
          className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {visibleAttractions.map((item) => {
            const isMarquee = item.featured && activeFilter === 'all';

            return (
              <article
                key={item.id}
                className={`group rounded-2xl bg-white border border-[#102A1E]/10 overflow-hidden flex flex-col ${
                  isMarquee ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                {item.image ? (
                  <div
                    className={`relative overflow-hidden bg-[#E1E9DD] ${
                      isMarquee ? 'aspect-[16/9] lg:aspect-[16/8.6]' : 'aspect-[4/3]'
                    }`}
                  >
                    <ParkImage
                      src={item.image}
                      alt={item.imageAlt ?? item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="px-6 pt-6 pb-2">
                    <div className="h-1 w-12 rounded-full bg-[#F2B01E]" aria-hidden="true" />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <p className="text-xs font-medium text-[#485E53]">{item.kicker}</p>
                    <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#102A1E]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#354E42]">
                      {item.description}
                    </p>

                    {item.highlights && (
                      <ul className="mt-4 space-y-1.5 text-sm text-[#102A1E]">
                        {item.highlights.map((hl) => (
                          <li key={hl} className="flex items-center gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#144A33] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#102A1E]/8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#485E53]">
                    <span>{item.requirement}</span>
                    <span className="font-semibold text-[#144A33] tabular-nums">
                      {item.includedText}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

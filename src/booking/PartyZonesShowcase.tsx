import { ArrowRight, Check } from 'lucide-react';
import { ParkImage } from '../components/ParkImage';
import { PARTY_ZONES, PartyZoneId } from '../utils/bookingLogic';

interface PartyZonesShowcaseProps {
  selectedZone: PartyZoneId;
  onSelectZone: (zone: PartyZoneId) => void;
}

export function PartyZonesShowcase({ selectedZone, onSelectZone }: PartyZonesShowcaseProps) {
  return (
    <section aria-labelledby="tischbereiche-heading" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#144A33] tracking-wide">
            4 liebevoll gedeckte Themenbereiche
          </p>
          <h1
            id="tischbereiche-heading"
            className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102A1E] text-balance"
          >
            Euer persönlicher Geburtstagstisch im Monki Park.
          </h1>
          <p className="mt-3 text-base text-[#354E42] leading-relaxed">
            Jeder Tischbereich ist für die gesamte Dauer eurer Feier exklusiv für eure Gruppe
            reserviert – fertig eingedeckt mit Geschirr, Saftkrügen und Platz für Geschenke.
          </p>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {PARTY_ZONES.map((zone) => {
            const isSelected = selectedZone === zone.id;
            return (
              <article
                key={zone.id}
                className={`rounded-3xl bg-white border overflow-hidden flex flex-col transition-colors ${
                  isSelected ? 'border-[#144A33] ring-1 ring-[#144A33]/20' : 'border-[#102A1E]/10'
                }`}
              >
                <div className="aspect-[16/10] bg-[#E1E9DD] overflow-hidden">
                  <ParkImage
                    src={zone.image}
                    alt={zone.imageAlt}
                    fallbackTitle={zone.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <p className="text-xs font-medium text-[#485E53] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>{zone.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Bis {zone.capacityMax} Kinder</span>
                      <span aria-hidden="true">·</span>
                      <span>Empfohlen {zone.ageRecommendation}</span>
                    </p>

                    <h2 className="mt-2 font-display text-2xl font-extrabold text-[#102A1E]">
                      {zone.name}
                    </h2>

                    <p className="mt-2.5 text-sm sm:text-base text-[#354E42] leading-relaxed">
                      {zone.description}
                    </p>

                    <ul className="mt-4 pt-4 border-t border-[#102A1E]/10 space-y-2 text-sm text-[#354E42]">
                      {zone.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#144A33] mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectZone(zone.id)}
                    className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#144A33] text-white hover:bg-[#1D5E42]'
                        : 'bg-[#EFF3EC] text-[#102A1E] hover:bg-[#E1E9DD]'
                    }`}
                  >
                    <span>
                      {isSelected ? `${zone.name} ausgewählt – Termin wählen` : `${zone.name} für Feier wählen`}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import {
  CakeChoice,
  calculateBirthdayPrice,
  clampCount,
  formatMealsSummary,
  getOpeningHoursForDate,
  MAX_PORTIONS_PER_DISH,
  MealQuantities,
  PartyExtraChoice,
} from './parkLogic';

export type TimeSlotId = '10:30' | '14:00' | '16:30';
export type PartyZoneId = 'dschungel' | 'piraten' | 'baumhaus' | 'safari';
export type BookingStatus = 'confirmed' | 'cancelled';

export interface TimeSlotOption {
  id: TimeSlotId;
  label: string;
  windowLabel: string;
  note: string;
  startHour: number;
  endHour: number;
}

export const TIME_SLOTS: TimeSlotOption[] = [
  {
    id: '10:30',
    label: 'Vormittags-Feier',
    windowLabel: '10:30 – 13:30 Uhr',
    note: 'Di, Do, Sa, So & Schulferien',
    startHour: 10.5,
    endHour: 13.5,
  },
  {
    id: '14:00',
    label: 'Nachmittags-Feier',
    windowLabel: '14:00 – 17:00 Uhr',
    note: 'Beliebtester Slot · täglich',
    startHour: 14,
    endHour: 17,
  },
  {
    id: '16:30',
    label: 'Spätnachmittag',
    windowLabel: '16:30 – 19:00 Uhr',
    note: 'Entspannte Abendstimmung',
    startHour: 16.5,
    endHour: 19,
  },
];

export interface PartyZoneInfo {
  id: PartyZoneId;
  name: string;
  subtitle: string;
  capacityMax: number;
  ageRecommendation: string;
  description: string;
  perks: string[];
  image: string;
  imageAlt: string;
}

export const PARTY_ZONES: PartyZoneInfo[] = [
  {
    id: 'dschungel',
    name: 'Dschungel-Tafel',
    subtitle: 'Direkt am großen Kletterdschungel',
    capacityMax: 16,
    ageRecommendation: '4 – 10 Jahre',
    description:
      'Unsere zentrale lange Geburtstagstafel mit direktem Blick auf die Wellenrutschen und tropischer Deko – ideal für energiegeladene Gruppen.',
    perks: ['Direkte Sicht auf den Spielbereich', 'Eigener Geschenketisch', 'Bis 16 Kinder'],
    image: '/src/assets/images/birthday_party_table_1797636429548.jpg',
    imageAlt: 'Festlich gedeckte Dschungel-Geburtstagstafel im Monki Park mit Torte und Saftkrügen.',
  },
  {
    id: 'piraten',
    name: 'Piraten-Bucht',
    subtitle: 'Neben der E-Go-Kart-Rennbahn',
    capacityMax: 14,
    ageRecommendation: '5 – 12 Jahre',
    description:
      'Abenteuerlicher Tischbereich nahe der Rennbahn und Sport-Arena – besonders beliebt bei kleinen Rennfahrerinnen und Kletterfans.',
    perks: ['Kurzer Weg zu den E-Carts', 'Ruhige Eltern-Sitzplätze', 'Bis 14 Kinder'],
    image: '/src/assets/images/attraction_ecarts_1797636429239.jpg',
    imageAlt: 'Elektrische Mini-Go-Karts auf der Indoor-Rennbahn neben der Piraten-Bucht.',
  },
  {
    id: 'baumhaus',
    name: 'Baumhaus-Lounge',
    subtitle: 'Erhöhter Panoramablick am Klettergarten',
    capacityMax: 20,
    ageRecommendation: '6 – 14 Jahre',
    description:
      'Unser großzügigster Bereich mit Blick auf Österreichs 1. Indoor-Hochseilklettergarten – perfekt für größere Klassen- und Freundesrunden.',
    perks: ['Platz für bis zu 20 Kinder', 'Blick auf den Hochseilklettergarten', 'Zusätzliche Eltern-Tische'],
    image: '/src/assets/images/attraction_high_ropes_1797636427699.jpg',
    imageAlt: 'Blick auf den Indoor-Hochseilklettergarten aus der Baumhaus-Lounge.',
  },
  {
    id: 'safari',
    name: 'Safari-Camp',
    subtitle: 'Ruhige Ecke nahe dem Kleinkindbereich',
    capacityMax: 12,
    ageRecommendation: '2 – 6 Jahre',
    description:
      'Geschützter, übersichtlicher Geburtstagsbereich direkt neben dem Softplay-Kleinkindbereich und dem Dschungel-Café.',
    perks: ['Ideal für jüngere Geburtstagskinder', 'Kurzer Weg zur Eltern-Lounge', 'Bis 12 Kinder'],
    image: '/src/assets/images/attraction_toddler_zone_1797636429080.jpg',
    imageAlt: 'Heller, geschützter Kleinkind-Spielbereich neben dem Safari-Camp.',
  },
];

export interface DateSlotAvailability {
  isOpen: boolean;
  hoursText: string;
  dayLabel: string;
  availableSlots: TimeSlotId[];
  closedReason?: string;
}

export function getAvailableSlotsForDate(
  isoDate: string,
  isSchoolHoliday = false
): DateSlotAvailability {
  const info = getOpeningHoursForDate(isoDate, isSchoolHoliday);
  if (!info.isOpen) {
    return {
      isOpen: false,
      hoursText: info.hoursText,
      dayLabel: info.label,
      availableSlots: [],
      closedReason: 'Am 25.12. (Christtag) ist der Monki Park geschlossen. Bitte wähle ein anderes Datum.',
    };
  }

  // Parse start & end hour from authentic opening-hours strings
  if (info.hoursText.startsWith('10:00 – 15:00')) {
    return {
      isOpen: true,
      hoursText: info.hoursText,
      dayLabel: info.label,
      availableSlots: ['10:30'],
    };
  }

  if (info.hoursText.startsWith('14:00 – 19:00')) {
    return {
      isOpen: true,
      hoursText: info.hoursText,
      dayLabel: info.label,
      availableSlots: ['14:00', '16:30'],
    };
  }

  if (info.hoursText.startsWith('13:00 – 19:00')) {
    return {
      isOpen: true,
      hoursText: info.hoursText,
      dayLabel: info.label,
      availableSlots: ['14:00', '16:30'],
    };
  }

  return {
    isOpen: true,
    hoursText: info.hoursText,
    dayLabel: info.label,
    availableSlots: ['10:30', '14:00', '16:30'],
  };
}

export function buildSlotKey(
  isoDate: string,
  timeSlot: TimeSlotId,
  partyZone: PartyZoneId
): string {
  const cleanTime = timeSlot.replace(':', '');
  return `${isoDate}_${cleanTime}_${partyZone}`;
}

export function generateBookingCode(isoDate: string, randomSuffix?: number): string {
  const compactDate = isoDate.replace(/-/g, '').slice(0, 8);
  const num =
    typeof randomSuffix === 'number'
      ? clampCount(randomSuffix, 1000, 9999)
      : Math.floor(1000 + Math.random() * 9000);
  return `MP-${compactDate}-${num}`;
}

export interface BookingPrefillParams {
  childrenCount: number;
  adultsCount: number;
  cake: CakeChoice;
  extra: PartyExtraChoice;
  meals: MealQuantities;
  date?: string;
  zone?: PartyZoneId;
  tab?: 'buchen' | 'bereiche' | 'meine-buchungen';
}

export function buildBookingPortalUrl(params: Partial<BookingPrefillParams>): string {
  const search = new URLSearchParams();
  if (params.childrenCount !== undefined) {
    search.set('children', String(clampCount(params.childrenCount, 6, 20)));
  }
  if (params.adultsCount !== undefined) {
    search.set('adults', String(clampCount(params.adultsCount, 2, 10)));
  }
  if (params.cake) search.set('cake', params.cake);
  if (params.extra) search.set('extra', params.extra);
  if (params.meals) {
    const nuggets = clampCount(params.meals.nuggets, 0, MAX_PORTIONS_PER_DISH);
    const schnitzel = clampCount(params.meals.schnitzel, 0, MAX_PORTIONS_PER_DISH);
    const spaghetti = clampCount(params.meals.spaghetti, 0, MAX_PORTIONS_PER_DISH);
    if (nuggets > 0) search.set('nuggets', String(nuggets));
    if (schnitzel > 0) search.set('schnitzel', String(schnitzel));
    if (spaghetti > 0) search.set('spaghetti', String(spaghetti));
  }
  if (params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
    search.set('date', params.date);
  }
  if (params.zone) search.set('zone', params.zone);
  if (params.tab) search.set('tab', params.tab);

  const query = search.toString();
  return query ? `/booking.html?${query}` : '/booking.html';
}

export function parseBookingPortalParams(searchString: string): BookingPrefillParams {
  const search = new URLSearchParams(searchString);
  const rawChildren = Number(search.get('children'));
  const rawAdults = Number(search.get('adults'));

  const childrenCount =
    Number.isFinite(rawChildren) && rawChildren >= 6 ? clampCount(rawChildren, 6, 20) : 6;
  const adultsCount =
    Number.isFinite(rawAdults) && rawAdults >= 2 ? clampCount(rawAdults, 2, 10) : 2;

  const cakeParam = search.get('cake');
  const cake: CakeChoice = cakeParam === 'strawberry' ? 'strawberry' : 'sacher';

  const extraParam = search.get('extra');
  const extra: PartyExtraChoice = extraParam === 'ecart' ? 'ecart' : 'ropes';

  const nuggets = clampCount(Number(search.get('nuggets') ?? 0), 0, MAX_PORTIONS_PER_DISH);
  const schnitzel = clampCount(Number(search.get('schnitzel') ?? 0), 0, MAX_PORTIONS_PER_DISH);
  const spaghetti = clampCount(Number(search.get('spaghetti') ?? 0), 0, MAX_PORTIONS_PER_DISH);

  // Gracefully support legacy single-meal URL links if present
  const legacyMeal = search.get('meal');
  const meals: MealQuantities = {
    nuggets: nuggets > 0 ? nuggets : legacyMeal === 'nuggets' ? childrenCount : 0,
    schnitzel: schnitzel > 0 ? schnitzel : legacyMeal === 'schnitzel' ? childrenCount : 0,
    spaghetti: spaghetti > 0 ? spaghetti : legacyMeal === 'spaghetti' ? childrenCount : 0,
  };

  const dateParam = search.get('date');
  const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : undefined;

  const zoneParam = search.get('zone');
  const zone: PartyZoneId | undefined =
    zoneParam === 'dschungel' ||
    zoneParam === 'piraten' ||
    zoneParam === 'baumhaus' ||
    zoneParam === 'safari'
      ? zoneParam
      : undefined;

  const tabParam = search.get('tab');
  const tab: 'buchen' | 'bereiche' | 'meine-buchungen' =
    tabParam === 'meine-buchungen' || tabParam === 'verwalten'
      ? 'meine-buchungen'
      : tabParam === 'bereiche'
        ? 'bereiche'
        : 'buchen';

  return {
    childrenCount,
    adultsCount,
    cake,
    extra,
    meals,
    date,
    zone,
    tab,
  };
}

export function getDefaultOpenDate(fromDate: Date = new Date()): string {
  // Default to 7 days from now, stepping forward if Dec 25
  const candidate = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate() + 7);
  for (let i = 0; i < 5; i++) {
    const iso = `${candidate.getFullYear()}-${String(candidate.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(candidate.getDate()).padStart(2, '0')}`;
    if (getOpeningHoursForDate(iso).isOpen) {
      return iso;
    }
    candidate.setDate(candidate.getDate() + 1);
  }
  return `${candidate.getFullYear()}-${String(candidate.getMonth() + 1).padStart(2, '0')}-${String(
    candidate.getDate()
  ).padStart(2, '0')}`;
}

export interface BookingContactInput {
  parentName: string;
  email: string;
  phone: string;
  childName: string;
  childAge: string;
  notes: string;
}

export interface BookingContactErrors {
  parentName?: string;
  email?: string;
  phone?: string;
  childName?: string;
  childAge?: string;
  notes?: string;
}

export function validateBookingContact(input: BookingContactInput): BookingContactErrors {
  const errors: BookingContactErrors = {};

  const parentName = input.parentName.trim();
  if (parentName.length < 2 || parentName.length > 100) {
    errors.parentName = 'Bitte gib deinen Vor- und Nachnamen an (2–100 Zeichen).';
  }

  const email = input.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 150) {
    errors.email = 'Bitte gib eine gültige E-Mail-Adresse an.';
  }

  const phone = input.phone.trim();
  const phoneDigits = phone.replace(/[^\d+]/g, '');
  if (phoneDigits.length < 7 || phone.length > 40) {
    errors.phone = 'Bitte gib eine erreichbare Telefonnummer an.';
  }

  const childName = input.childName.trim();
  if (childName.length < 1 || childName.length > 60) {
    errors.childName = 'Bitte gib den Vornamen des Geburtstagskinds an.';
  }

  const ageNum = Number(input.childAge);
  if (!input.childAge.trim() || !Number.isInteger(ageNum) || ageNum < 1 || ageNum > 16) {
    errors.childAge = 'Bitte gib ein Alter zwischen 1 und 16 Jahren an.';
  }

  if (input.notes.trim().length > 500) {
    errors.notes = 'Hinweise dürfen maximal 500 Zeichen lang sein.';
  }

  return errors;
}

export function isZoneCapacitySufficient(zoneId: PartyZoneId, childrenCount: number): boolean {
  const zone = PARTY_ZONES.find((z) => z.id === zoneId);
  if (!zone) return false;
  return childrenCount <= zone.capacityMax;
}

export function getCakeLabel(cake: CakeChoice): string {
  return cake === 'sacher' ? 'Sachertorte' : 'Erdbeertorte';
}

export function getExtraLabel(extra: PartyExtraChoice): string {
  return extra === 'ropes' ? 'Hochseilklettergarten (1 Runde)' : 'E-Cart Jeton (1 Fahrt)';
}

export function getMealsLabel(meals: MealQuantities): string {
  return formatMealsSummary(meals);
}

export function getZoneName(zoneId: PartyZoneId): string {
  return PARTY_ZONES.find((z) => z.id === zoneId)?.name ?? zoneId;
}

export function computeConfirmedBookingTotal(config: {
  childrenCount: number;
  adultsCount: number;
  cake: CakeChoice;
  extra: PartyExtraChoice;
  meals: MealQuantities;
}): number {
  return calculateBirthdayPrice(config).total;
}

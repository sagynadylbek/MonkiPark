export type TariffType = 'day' | 'evening' | 'hour';
export type AgeFilter = 'all' | 'toddlers' | 'kids' | 'adventurers' | 'parents';
export type CakeChoice = 'sacher' | 'strawberry';
export type PartyExtraChoice = 'ropes' | 'ecart';
export type MealChoice = 'none' | 'nuggets' | 'schnitzel' | 'spaghetti';

export interface TariffRates {
  id: TariffType;
  label: string;
  shortLabel: string;
  validNote: string;
  toddler: number; // 1–3 Jahre (mit e-card)
  child: number; // 4–20 Jahre
  adult: number; // ab 21 Jahre
}

export const TARIFF_RATES: Record<TariffType, TariffRates> = {
  day: {
    id: 'day',
    label: 'Tageskarte',
    shortLabel: 'Tageskarte',
    validNote: 'Unbegrenzter Spielspaß den ganzen Tag',
    toddler: 6.9,
    child: 15.9,
    adult: 4.5,
  },
  evening: {
    id: 'evening',
    label: 'Abendkarte (ab 17:00 Uhr)',
    shortLabel: 'Abendkarte',
    validNote: 'Täglich ab 17:00 Uhr bis 19:00 Uhr',
    toddler: 5.5,
    child: 10.9,
    adult: 3.5,
  },
  hour: {
    id: 'hour',
    label: 'Zeitkarte (1 Stunde)',
    shortLabel: '1-Std.-Karte',
    validNote: 'Mo–Fr bis 16:59 Uhr (außer Ferien & Feiertage)',
    toddler: 4.9,
    child: 9.5,
    adult: 2.9,
  },
};

export const EXTRA_PRICES = {
  ropesDayTicket: 4.9,
  ecartToken: 1.0,
} as const;

export const BIRTHDAY_PRICING = {
  basePackage: 140.0,
  includedChildren: 6,
  includedAdults: 2,
  extraChild: 19.0,
  extraAdult: 4.5,
  warmMealPerChild: 4.9,
} as const;

export interface VisitCalculatorInput {
  tariff: TariffType;
  toddlers: number;
  children: number;
  adults: number;
  ropesTickets: number;
  ecartTokens: number;
}

export interface VisitPriceResult {
  admissionSubtotal: number;
  extrasSubtotal: number;
  total: number;
  savingsVsDay: number;
  totalVisitors: number;
}

export function clampCount(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function calculateVisitPrice(input: VisitCalculatorInput): VisitPriceResult {
  const rate = TARIFF_RATES[input.tariff];
  const dayRate = TARIFF_RATES.day;

  const toddlers = clampCount(input.toddlers, 0, 15);
  const children = clampCount(input.children, 0, 20);
  const adults = clampCount(input.adults, 0, 15);
  const ropesTickets = clampCount(input.ropesTickets, 0, 20);
  const ecartTokens = clampCount(input.ecartTokens, 0, 30);

  const admissionSubtotal = roundEur(
    toddlers * rate.toddler + children * rate.child + adults * rate.adult
  );
  const dayAdmission = roundEur(
    toddlers * dayRate.toddler + children * dayRate.child + adults * dayRate.adult
  );
  const extrasSubtotal = roundEur(
    ropesTickets * EXTRA_PRICES.ropesDayTicket + ecartTokens * EXTRA_PRICES.ecartToken
  );

  const total = roundEur(admissionSubtotal + extrasSubtotal);
  const savingsVsDay = input.tariff === 'day' ? 0 : Math.max(0, roundEur(dayAdmission - admissionSubtotal));

  return {
    admissionSubtotal,
    extrasSubtotal,
    total,
    savingsVsDay,
    totalVisitors: toddlers + children + adults,
  };
}

export interface MealQuantities {
  nuggets: number;
  schnitzel: number;
  spaghetti: number;
}

export type MealDishKey = keyof MealQuantities;

export const MEAL_DISHES: { id: MealDishKey; label: string; shortLabel: string }[] = [
  { id: 'nuggets', label: 'Chicken Nuggets & Pommes', shortLabel: 'Nuggets' },
  { id: 'schnitzel', label: 'Kinderschnitzel & Pommes', shortLabel: 'Schnitzel' },
  { id: 'spaghetti', label: 'Spaghetti Bolognese', shortLabel: 'Spaghetti' },
];

export const MAX_PORTIONS_PER_DISH = 30;

export function createEmptyMeals(): MealQuantities {
  return { nuggets: 0, schnitzel: 0, spaghetti: 0 };
}

export function getTotalMealPortions(meals: MealQuantities): number {
  return (
    clampCount(meals.nuggets, 0, MAX_PORTIONS_PER_DISH) +
    clampCount(meals.schnitzel, 0, MAX_PORTIONS_PER_DISH) +
    clampCount(meals.spaghetti, 0, MAX_PORTIONS_PER_DISH)
  );
}

export function formatMealsSummary(meals: MealQuantities): string {
  const parts: string[] = [];
  for (const dish of MEAL_DISHES) {
    const count = clampCount(meals[dish.id], 0, MAX_PORTIONS_PER_DISH);
    if (count > 0) {
      parts.push(`${count}× ${dish.shortLabel}`);
    }
  }
  return parts.length > 0 ? parts.join(', ') : 'Ohne warmes Essen';
}

export interface BirthdayConfig {
  childrenCount: number;
  adultsCount: number;
  cake: CakeChoice;
  extra: PartyExtraChoice;
  meals: MealQuantities;
}

export interface BirthdayPriceResult {
  basePrice: number;
  extraChildrenCount: number;
  extraChildrenCost: number;
  extraAdultsCount: number;
  extraAdultsCost: number;
  totalMealPortions: number;
  mealCost: number;
  total: number;
  perChildEffective: number;
}

export function calculateBirthdayPrice(config: BirthdayConfig): BirthdayPriceResult {
  const childrenCount = clampCount(config.childrenCount, 6, 20);
  const adultsCount = clampCount(config.adultsCount, 2, 10);

  const extraChildrenCount = Math.max(0, childrenCount - BIRTHDAY_PRICING.includedChildren);
  const extraAdultsCount = Math.max(0, adultsCount - BIRTHDAY_PRICING.includedAdults);

  const extraChildrenCost = roundEur(extraChildrenCount * BIRTHDAY_PRICING.extraChild);
  const extraAdultsCost = roundEur(extraAdultsCount * BIRTHDAY_PRICING.extraAdult);

  const totalMealPortions = getTotalMealPortions(config.meals);
  const mealCost = roundEur(totalMealPortions * BIRTHDAY_PRICING.warmMealPerChild);

  const total = roundEur(
    BIRTHDAY_PRICING.basePackage + extraChildrenCost + extraAdultsCost + mealCost
  );

  return {
    basePrice: BIRTHDAY_PRICING.basePackage,
    extraChildrenCount,
    extraChildrenCost,
    extraAdultsCount,
    extraAdultsCost,
    totalMealPortions,
    mealCost,
    total,
    perChildEffective: roundEur(total / childrenCount),
  };
}

export interface OpeningHoursInfo {
  isOpen: boolean;
  hoursText: string;
  label: string;
  isSpecial: boolean;
}

/**
 * Returns authentic Monki Park opening hours for a given YYYY-MM-DD date string.
 * Regular schedule:
 * - Mon (1), Wed (3), Fri (5): 13:00 – 19:00
 * - Tue (2), Thu (4): 10:00 – 19:00
 * - Sat (6), Sun (0), Holidays & School Holidays: 10:00 – 19:00
 * Special dates (from monkipark.at):
 * - 24.12.: 10:00 – 15:00
 * - 25.12.: Geschlossen
 * - 31.12.: 10:00 – 15:00
 * - 01.01.: 14:00 – 19:00
 * - 26.12. – 06.01. (other days): 10:00 – 19:00
 */
export function getOpeningHoursForDate(
  isoDate: string,
  isSchoolHoliday = false
): OpeningHoursInfo {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return {
      isOpen: true,
      hoursText: '10:00 – 19:00 Uhr',
      label: 'Reguläre Öffnungszeit',
      isSpecial: false,
    };
  }

  const [year, month, day] = parts;
  const mmdd = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  if (mmdd === '12-24') {
    return {
      isOpen: true,
      hoursText: '10:00 – 15:00 Uhr',
      label: 'Heiligabend (Sonder-Öffnungszeit)',
      isSpecial: true,
    };
  }
  if (mmdd === '12-25') {
    return {
      isOpen: false,
      hoursText: 'Geschlossen',
      label: 'Christtag (Ruhetag)',
      isSpecial: true,
    };
  }
  if (mmdd === '12-31') {
    return {
      isOpen: true,
      hoursText: '10:00 – 15:00 Uhr',
      label: 'Silvester (Sonder-Öffnungszeit)',
      isSpecial: true,
    };
  }
  if (mmdd === '01-01') {
    return {
      isOpen: true,
      hoursText: '14:00 – 19:00 Uhr',
      label: 'Neujahr (Sonder-Öffnungszeit)',
      isSpecial: true,
    };
  }

  const isWinterHolidayRange =
    (month === 12 && day >= 26 && day <= 30) || (month === 1 && day >= 2 && day <= 6);
  if (isWinterHolidayRange) {
    return {
      isOpen: true,
      hoursText: '10:00 – 19:00 Uhr',
      label: 'Weihnachtsferien (Sonder-Öffnungszeit)',
      isSpecial: true,
    };
  }

  if (isSchoolHoliday) {
    return {
      isOpen: true,
      hoursText: '10:00 – 19:00 Uhr',
      label: 'Ferienbetrieb (Mo–So)',
      isSpecial: false,
    };
  }

  // Use UTC noon to avoid timezone day-shift
  const weekday = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();

  if (weekday === 0 || weekday === 6) {
    return {
      isOpen: true,
      hoursText: '10:00 – 19:00 Uhr',
      label: 'Wochenende (Sa & So)',
      isSpecial: false,
    };
  }

  if (weekday === 2 || weekday === 4) {
    return {
      isOpen: true,
      hoursText: '10:00 – 19:00 Uhr',
      label: 'Dienstag & Donnerstag (Vormittags geöffnet)',
      isSpecial: false,
    };
  }

  return {
    isOpen: true,
    hoursText: '13:00 – 19:00 Uhr',
    label: 'Montag, Mittwoch & Freitag',
    isSpecial: false,
  };
}

export interface BirthdayInquiryForm {
  parentName: string;
  email: string;
  phone: string;
  preferredDate: string;
  childName: string;
  childAge: string;
  notes: string;
}

export interface ValidationErrors {
  parentName?: string;
  email?: string;
  phone?: string;
  preferredDate?: string;
  childName?: string;
}

export function validateBirthdayInquiry(form: BirthdayInquiryForm): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!form.parentName.trim() || form.parentName.trim().length < 2) {
    errors.parentName = 'Bitte gib deinen Vor- und Nachnamen an.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(form.email.trim())) {
    errors.email = 'Bitte gib eine gültige E-Mail-Adresse an.';
  }

  const phoneDigits = form.phone.replace(/[^\d+]/g, '');
  if (phoneDigits.length < 7) {
    errors.phone = 'Bitte gib eine erreichbare Telefonnummer an.';
  }

  if (!form.preferredDate.trim()) {
    errors.preferredDate = 'Bitte wähle ein Wunschdatum für die Feier.';
  } else {
    const hours = getOpeningHoursForDate(form.preferredDate);
    if (!hours.isOpen) {
      errors.preferredDate = 'Am 25.12. hat der Monki Park geschlossen. Bitte wähle ein anderes Datum.';
    }
  }

  if (!form.childName.trim()) {
    errors.childName = 'Bitte gib den Vornamen des Geburtstagskinds an.';
  }

  return errors;
}

export function validateEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function formatEur(amount: number): string {
  return `€ ${amount.toFixed(2).replace('.', ',')}`;
}

export function formatGermanDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  if (!year || !month || !day) return isoDate;
  return `${day.padStart(2, '0')}.${month.padStart(2, '0')}.${year}`;
}

export function roundEur(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export interface AttractionItem {
  id: string;
  title: string;
  kicker: string;
  description: string;
  ageGroups: Exclude<AgeFilter, 'all'>[];
  requirement: string;
  includedText: string;
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  highlights?: string[];
}

export function filterAttractions(
  items: AttractionItem[],
  filter: AgeFilter
): AttractionItem[] {
  if (filter === 'all') return items;
  return items.filter((item) => item.ageGroups.includes(filter));
}

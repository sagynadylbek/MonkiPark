import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateVisitPrice,
  calculateBirthdayPrice,
  createEmptyMeals,
  formatMealsSummary,
  getOpeningHoursForDate,
  validateBirthdayInquiry,
  filterAttractions,
  formatEur,
  formatGermanDate,
} from './parkLogic';
import { ATTRACTIONS } from '../data/monkiData';

test('calculateVisitPrice computes day, evening, and hour tariffs with extras accurately', () => {
  const dayRes = calculateVisitPrice({
    tariff: 'day',
    toddlers: 1,
    children: 2,
    adults: 2,
    ropesTickets: 1,
    ecartTokens: 2,
  });
  // 1*6.90 + 2*15.90 + 2*4.50 = 6.9 + 31.8 + 9.0 = 47.70; extras: 4.90 + 2.00 = 6.90
  assert.equal(dayRes.admissionSubtotal, 47.7);
  assert.equal(dayRes.extrasSubtotal, 6.9);
  assert.equal(dayRes.total, 54.6);
  assert.equal(dayRes.savingsVsDay, 0);

  const eveningRes = calculateVisitPrice({
    tariff: 'evening',
    toddlers: 0,
    children: 2,
    adults: 2,
    ropesTickets: 0,
    ecartTokens: 0,
  });
  // 2*10.90 + 2*3.50 = 28.80; day would be 2*15.90 + 2*4.50 = 40.80 -> savings 12.00
  assert.equal(eveningRes.total, 28.8);
  assert.equal(eveningRes.savingsVsDay, 12);
});

test('calculateBirthdayPrice handles base package, extra guests, and flexible per-dish meal quantities', () => {
  const base = calculateBirthdayPrice({
    childrenCount: 6,
    adultsCount: 2,
    cake: 'sacher',
    extra: 'ropes',
    meals: createEmptyMeals(),
  });
  assert.equal(base.total, 140);
  assert.equal(base.extraChildrenCount, 0);
  assert.equal(base.extraAdultsCount, 0);
  assert.equal(base.totalMealPortions, 0);
  assert.equal(base.mealCost, 0);
  assert.equal(formatMealsSummary(createEmptyMeals()), 'Ohne warmes Essen');

  const mixedMeals = { nuggets: 3, schnitzel: 2, spaghetti: 1 };
  const expanded = calculateBirthdayPrice({
    childrenCount: 8,
    adultsCount: 4,
    cake: 'strawberry',
    extra: 'ecart',
    meals: mixedMeals,
  });
  // 140 + 2*19 (38) + 2*4.5 (9) + (3+2+1)*4.9 (29.4) = 216.4
  assert.equal(expanded.extraChildrenCount, 2);
  assert.equal(expanded.extraAdultsCount, 2);
  assert.equal(expanded.totalMealPortions, 6);
  assert.equal(expanded.mealCost, 29.4);
  assert.equal(expanded.total, 216.4);
  assert.equal(formatMealsSummary(mixedMeals), '3× Nuggets, 2× Schnitzel, 1× Spaghetti');
});

test('getOpeningHoursForDate handles regular weekdays, Tue/Thu mornings, weekends, holidays, and Dec 25 closure', () => {
  // 2026-06-15 is Monday -> 13:00 – 19:00
  const mon = getOpeningHoursForDate('2026-06-15', false);
  assert.equal(mon.hoursText, '13:00 – 19:00 Uhr');
  assert.equal(mon.isOpen, true);

  // 2026-06-16 is Tuesday -> 10:00 – 19:00
  const tue = getOpeningHoursForDate('2026-06-16', false);
  assert.equal(tue.hoursText, '10:00 – 19:00 Uhr');

  // School holiday on Monday -> 10:00 – 19:00
  const monHoliday = getOpeningHoursForDate('2026-06-15', true);
  assert.equal(monHoliday.hoursText, '10:00 – 19:00 Uhr');

  // Special dates from monkipark.at
  assert.equal(getOpeningHoursForDate('2026-12-24').hoursText, '10:00 – 15:00 Uhr');
  assert.equal(getOpeningHoursForDate('2026-12-25').isOpen, false);
  assert.equal(getOpeningHoursForDate('2026-12-31').hoursText, '10:00 – 15:00 Uhr');
  assert.equal(getOpeningHoursForDate('2027-01-01').hoursText, '14:00 – 19:00 Uhr');
  assert.equal(getOpeningHoursForDate('2026-12-28').hoursText, '10:00 – 19:00 Uhr');
});

test('validateBirthdayInquiry catches missing/invalid fields and Dec 25 closure', () => {
  const emptyErrors = validateBirthdayInquiry({
    parentName: '',
    email: 'invalid',
    phone: '12',
    preferredDate: '',
    childName: '',
    childAge: '',
    notes: '',
  });
  assert.ok(emptyErrors.parentName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.preferredDate);
  assert.ok(emptyErrors.childName);

  const christmasErrors = validateBirthdayInquiry({
    parentName: 'Anna Gruber',
    email: 'anna@example.at',
    phone: '+43 660 1234567',
    preferredDate: '2026-12-25',
    childName: 'Lukas',
    childAge: '7',
    notes: '',
  });
  assert.ok(christmasErrors.preferredDate);
  assert.equal(christmasErrors.email, undefined);

  const validErrors = validateBirthdayInquiry({
    parentName: 'Anna Gruber',
    email: 'anna@example.at',
    phone: '+43 660 1234567',
    preferredDate: '2026-06-20',
    childName: 'Lukas',
    childAge: '7',
    notes: 'Bitte keine Nüsse',
  });
  assert.deepEqual(validErrors, {});
});

test('filterAttractions returns matching age groups and formatEur formats German euro strings', () => {
  assert.equal(filterAttractions(ATTRACTIONS, 'all').length, 6);
  const toddlers = filterAttractions(ATTRACTIONS, 'toddlers');
  assert.ok(toddlers.some((a) => a.id === 'kleinkindbereich'));
  assert.ok(!toddlers.some((a) => a.id === 'hochseilklettergarten'));
  assert.equal(formatEur(140), '€ 140,00');
  assert.equal(formatEur(15.9), '€ 15,90');
  assert.equal(formatGermanDate('2026-07-18'), '18.07.2026');
});

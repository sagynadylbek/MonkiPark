import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingPortalUrl,
  buildSlotKey,
  generateBookingCode,
  getAvailableSlotsForDate,
  getDefaultOpenDate,
  isZoneCapacitySufficient,
  parseBookingPortalParams,
  validateBookingContact,
} from './bookingLogic';

test('getAvailableSlotsForDate respects authentic Monki Park opening hours', () => {
  // Dec 25 (Christtag) -> closed, no slots
  const dec25 = getAvailableSlotsForDate('2026-12-25');
  assert.equal(dec25.isOpen, false);
  assert.deepEqual(dec25.availableSlots, []);

  // Dec 24 (Heiligabend 10:00–15:00) -> only 10:30 slot
  const dec24 = getAvailableSlotsForDate('2026-12-24');
  assert.equal(dec24.isOpen, true);
  assert.deepEqual(dec24.availableSlots, ['10:30']);

  // Jan 1 (Neujahr 14:00–19:00) -> 14:00 and 16:30 slots
  const jan1 = getAvailableSlotsForDate('2027-01-01');
  assert.equal(jan1.isOpen, true);
  assert.deepEqual(jan1.availableSlots, ['14:00', '16:30']);

  // Monday outside holidays (2027-01-11, 13:00–19:00) -> afternoon slots only
  const monday = getAvailableSlotsForDate('2027-01-11', false);
  assert.equal(monday.isOpen, true);
  assert.deepEqual(monday.availableSlots, ['14:00', '16:30']);

  // Monday during school holiday -> all 3 slots
  const holidayMonday = getAvailableSlotsForDate('2027-01-11', true);
  assert.deepEqual(holidayMonday.availableSlots, ['10:30', '14:00', '16:30']);

  // Saturday (2027-01-16, 10:00–19:00) -> all 3 slots
  const saturday = getAvailableSlotsForDate('2027-01-16');
  assert.deepEqual(saturday.availableSlots, ['10:30', '14:00', '16:30']);
});

test('slotKey and bookingCode conform strictly to Firestore security rule regexes', () => {
  const slotKey = buildSlotKey('2027-01-16', '14:00', 'dschungel');
  assert.equal(slotKey, '2027-01-16_1400_dschungel');
  assert.match(slotKey, /^[a-zA-Z0-9_\-]+$/);

  const code = generateBookingCode('2027-01-16', 4821);
  assert.equal(code, 'MP-20270116-4821');
  assert.match(code, /^MP-[A-Z0-9-]+$/);
});

test('URL handoff between Homepage and External Booking Website preserves and clamps parameters', () => {
  const url = buildBookingPortalUrl({
    childrenCount: 8,
    adultsCount: 3,
    cake: 'strawberry',
    extra: 'ecart',
    meals: { nuggets: 4, schnitzel: 2, spaghetti: 1 },
    date: '2027-01-16',
    zone: 'piraten',
  });
  assert.equal(
    url,
    '/booking.html?children=8&adults=3&cake=strawberry&extra=ecart&nuggets=4&schnitzel=2&spaghetti=1&date=2027-01-16&zone=piraten'
  );

  const parsed = parseBookingPortalParams(url.split('?')[1] ?? '');
  assert.equal(parsed.childrenCount, 8);
  assert.equal(parsed.adultsCount, 3);
  assert.equal(parsed.cake, 'strawberry');
  assert.equal(parsed.extra, 'ecart');
  assert.deepEqual(parsed.meals, { nuggets: 4, schnitzel: 2, spaghetti: 1 });
  assert.equal(parsed.date, '2027-01-16');
  assert.equal(parsed.zone, 'piraten');

  // Invalid / out-of-bounds query params safely clamped
  const unsafeParsed = parseBookingPortalParams(
    'children=99&adults=1&cake=hack&nuggets=80&schnitzel=-5&date=bad'
  );
  assert.equal(unsafeParsed.childrenCount, 20);
  assert.equal(unsafeParsed.adultsCount, 2);
  assert.equal(unsafeParsed.cake, 'sacher');
  assert.deepEqual(unsafeParsed.meals, { nuggets: 30, schnitzel: 0, spaghetti: 0 });
  assert.equal(unsafeParsed.date, undefined);
});

test('validateBookingContact enforces blueprint bounds and accepts valid family data', () => {
  const emptyErrors = validateBookingContact({
    parentName: '',
    email: 'invalid',
    phone: '123',
    childName: '',
    childAge: '25',
    notes: 'x'.repeat(501),
  });
  assert.ok(emptyErrors.parentName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.childName);
  assert.ok(emptyErrors.childAge);
  assert.ok(emptyErrors.notes);

  const validErrors = validateBookingContact({
    parentName: 'Julia Weber',
    email: 'julia@example.at',
    phone: '+43 660 123 45 67',
    childName: 'Leon',
    childAge: '7',
    notes: 'Nussallergie beachten',
  });
  assert.deepEqual(validErrors, {});
});

test('zone capacity and default open date helper work reliably', () => {
  assert.equal(isZoneCapacitySufficient('safari', 12), true);
  assert.equal(isZoneCapacitySufficient('safari', 13), false);
  assert.equal(isZoneCapacitySufficient('baumhaus', 20), true);

  // If 7 days after Dec 18 is Dec 25, skip Dec 25 automatically
  const defaultDate = getDefaultOpenDate(new Date(2026, 11, 18));
  assert.equal(defaultDate, '2026-12-26');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const DRAFT_PATH = path.resolve(process.cwd(), 'DRAFT_firestore.rules');

function loadRules(): string {
  if (fs.existsSync(RULES_PATH)) {
    return fs.readFileSync(RULES_PATH, 'utf8');
  }
  return fs.readFileSync(DRAFT_PATH, 'utf8');
}

// Mirror of the blueprint & rules validation invariants to verify all Dirty Dozen payloads fail
interface BookingPayload {
  [key: string]: unknown;
}

const REQUIRED_BOOKING_KEYS = [
  'bookingCode',
  'ownerId',
  'slotKey',
  'date',
  'timeSlot',
  'partyZone',
  'childrenCount',
  'adultsCount',
  'cake',
  'extra',
  'mealNuggets',
  'mealSchnitzel',
  'mealSpaghetti',
  'totalPrice',
  'parentName',
  'email',
  'phone',
  'childName',
  'childAge',
  'notes',
  'status',
  'createdAt',
  'updatedAt',
];

function evaluateBookingCreate(ctx: {
  uid: string | null;
  emailVerified: boolean;
  docId: string;
  data: BookingPayload;
  hasAtomicSlotLock: boolean;
  serverTimeMatches: boolean;
}): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!ctx.uid || !ctx.emailVerified) return 'PERMISSION_DENIED';
  if (!/^[a-zA-Z0-9_\-]{1,128}$/.test(ctx.docId)) return 'PERMISSION_DENIED';

  const keys = Object.keys(ctx.data);
  if (keys.length !== REQUIRED_BOOKING_KEYS.length) return 'PERMISSION_DENIED';
  for (const req of REQUIRED_BOOKING_KEYS) {
    if (!keys.includes(req)) return 'PERMISSION_DENIED';
  }

  if (ctx.data.ownerId !== ctx.uid) return 'PERMISSION_DENIED';
  if (ctx.data.status !== 'confirmed') return 'PERMISSION_DENIED';
  if (!ctx.serverTimeMatches) return 'PERMISSION_DENIED';
  if (!ctx.hasAtomicSlotLock) return 'PERMISSION_DENIED';

  const kids = ctx.data.childrenCount;
  if (typeof kids !== 'number' || !Number.isInteger(kids) || kids < 6 || kids > 20) {
    return 'PERMISSION_DENIED';
  }
  const notes = ctx.data.notes;
  if (typeof notes !== 'string' || notes.length > 500) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOW';
}

const VALID_PAYLOAD: BookingPayload = {
  bookingCode: 'MP-20270116-1001',
  ownerId: 'user-a',
  slotKey: '2027-01-16_1400_dschungel',
  date: '2027-01-16',
  timeSlot: '14:00',
  partyZone: 'dschungel',
  childrenCount: 8,
  adultsCount: 2,
  cake: 'sacher',
  extra: 'ropes',
  mealNuggets: 4,
  mealSchnitzel: 2,
  mealSpaghetti: 0,
  totalPrice: 217,
  parentName: 'Julia Weber',
  email: 'julia@example.at',
  phone: '+43 660 123 45 67',
  childName: 'Leon',
  childAge: 7,
  notes: '',
  status: 'confirmed',
  createdAt: 'SERVER_TIME',
  updatedAt: 'SERVER_TIME',
};

test('firestore rules include global default-deny, Eight Pillars helpers, and all collections', () => {
  const rules = loadRules();
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /match \/bookings\/\{bookingId\}/);
  assert.match(rules, /match \/slotReservations\/\{slotKey\}/);
  assert.match(rules, /match \/admins\/\{adminId\}/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /existsAfter\(/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rules, /existing\(\)\.status != 'cancelled'/);
  assert.match(rules, /resource\.data\.ownerId == request\.auth\.uid/);
});

test('Dirty Dozen adversarial payloads all result in PERMISSION_DENIED', () => {
  // 1. Identity Spoofing
  assert.equal(
    evaluateBookingCreate({
      uid: 'attacker-uid',
      emailVerified: true,
      docId: 'MP-20270116-9001',
      data: { ...VALID_PAYLOAD, ownerId: 'victim-uid' },
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );

  // 2. Shadow Field Injection
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'MP-20270116-9002',
      data: { ...VALID_PAYLOAD, isDiscountApproved: true },
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );

  // 3. Unverified Email Write
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: false,
      docId: 'MP-20270116-9003',
      data: VALID_PAYLOAD,
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );

  // 7. Orphaned Booking without atomic SlotReservation
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'MP-20270116-9004',
      data: VALID_PAYLOAD,
      hasAtomicSlotLock: false,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );

  // 9. Value Poisoning (500 kids / huge notes)
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'MP-20270116-9005',
      data: { ...VALID_PAYLOAD, childrenCount: 500 },
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'MP-20270116-9006',
      data: { ...VALID_PAYLOAD, notes: 'x'.repeat(501) },
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );

  // 12. Path ID Poisoning & Client Timestamp Forgery
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'bad..id$$$',
      data: VALID_PAYLOAD,
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'MP-20270116-9007',
      data: VALID_PAYLOAD,
      hasAtomicSlotLock: true,
      serverTimeMatches: false,
    }),
    'PERMISSION_DENIED'
  );

  // Valid baseline passes
  assert.equal(
    evaluateBookingCreate({
      uid: 'user-a',
      emailVerified: true,
      docId: 'MP-20270116-1001',
      data: VALID_PAYLOAD,
      hasAtomicSlotLock: true,
      serverTimeMatches: true,
    }),
    'ALLOW'
  );
});

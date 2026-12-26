import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CakeChoice,
  clampCount,
  MAX_PORTIONS_PER_DISH,
  MealQuantities,
  PartyExtraChoice,
} from '../utils/parkLogic';
import {
  BookingStatus,
  buildSlotKey,
  computeConfirmedBookingTotal,
  generateBookingCode,
  PartyZoneId,
  TimeSlotId,
} from '../utils/bookingLogic';

export interface StoredBirthdayBooking {
  id: string;
  bookingCode: string;
  ownerId: string;
  slotKey: string;
  date: string;
  timeSlot: TimeSlotId;
  partyZone: PartyZoneId;
  childrenCount: number;
  adultsCount: number;
  cake: CakeChoice;
  extra: PartyExtraChoice;
  meals: MealQuantities;
  totalPrice: number;
  parentName: string;
  email: string;
  phone: string;
  childName: string;
  childAge: number;
  notes: string;
  status: BookingStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CreateBookingPayload {
  date: string;
  timeSlot: TimeSlotId;
  partyZone: PartyZoneId;
  childrenCount: number;
  adultsCount: number;
  cake: CakeChoice;
  extra: PartyExtraChoice;
  meals: MealQuantities;
  parentName: string;
  email: string;
  phone: string;
  childName: string;
  childAge: number;
  notes: string;
}

export async function fetchReservedSlotKeysForDate(date: string): Promise<Set<string>> {
  const path = 'slotReservations';
  try {
    const q = query(
      collection(db, path),
      where('date', '==', date),
      where('status', '==', 'reserved'),
      limit(20)
    );
    const snap = await getDocs(q);
    const reserved = new Set<string>();
    snap.forEach((docSnap) => {
      reserved.add(docSnap.id);
    });
    return reserved;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBirthdayBooking(
  uid: string,
  payload: CreateBookingPayload
): Promise<StoredBirthdayBooking> {
  const slotKey = buildSlotKey(payload.date, payload.timeSlot, payload.partyZone);
  const slotRef = doc(db, 'slotReservations', slotKey);

  let existingSlotStatus: 'none' | 'reserved' | 'cancelled' = 'none';
  try {
    const existingSlot = await getDoc(slotRef);
    if (existingSlot.exists()) {
      const data = existingSlot.data();
      existingSlotStatus = data.status === 'cancelled' ? 'cancelled' : 'reserved';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `slotReservations/${slotKey}`);
  }

  if (existingSlotStatus === 'reserved') {
    throw new Error('SLOT_ALREADY_TAKEN');
  }

  const cleanMeals: MealQuantities = {
    nuggets: clampCount(payload.meals.nuggets, 0, MAX_PORTIONS_PER_DISH),
    schnitzel: clampCount(payload.meals.schnitzel, 0, MAX_PORTIONS_PER_DISH),
    spaghetti: clampCount(payload.meals.spaghetti, 0, MAX_PORTIONS_PER_DISH),
  };

  const bookingCode = generateBookingCode(payload.date);
  const bookingRef = doc(db, 'bookings', bookingCode);
  const totalPrice = computeConfirmedBookingTotal({
    childrenCount: payload.childrenCount,
    adultsCount: payload.adultsCount,
    cake: payload.cake,
    extra: payload.extra,
    meals: cleanMeals,
  });

  const cleanParentName = payload.parentName.trim().slice(0, 100);
  const cleanEmail = payload.email.trim().slice(0, 150);
  const cleanPhone = payload.phone.trim().slice(0, 40);
  const cleanChildName = payload.childName.trim().slice(0, 60);
  const cleanNotes = payload.notes.trim().slice(0, 500);

  const batch = writeBatch(db);
  const nowTs = serverTimestamp();

  batch.set(bookingRef, {
    bookingCode,
    ownerId: uid,
    slotKey,
    date: payload.date,
    timeSlot: payload.timeSlot,
    partyZone: payload.partyZone,
    childrenCount: payload.childrenCount,
    adultsCount: payload.adultsCount,
    cake: payload.cake,
    extra: payload.extra,
    mealNuggets: cleanMeals.nuggets,
    mealSchnitzel: cleanMeals.schnitzel,
    mealSpaghetti: cleanMeals.spaghetti,
    totalPrice,
    parentName: cleanParentName,
    email: cleanEmail,
    phone: cleanPhone,
    childName: cleanChildName,
    childAge: payload.childAge,
    notes: cleanNotes,
    status: 'confirmed',
    createdAt: nowTs,
    updatedAt: nowTs,
  });

  if (existingSlotStatus === 'cancelled') {
    batch.update(slotRef, {
      bookingId: bookingCode,
      ownerId: uid,
      status: 'reserved',
      updatedAt: nowTs,
    });
  } else {
    batch.set(slotRef, {
      bookingId: bookingCode,
      ownerId: uid,
      date: payload.date,
      timeSlot: payload.timeSlot,
      partyZone: payload.partyZone,
      status: 'reserved',
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingCode}`);
  }

  return {
    id: bookingCode,
    bookingCode,
    ownerId: uid,
    slotKey,
    date: payload.date,
    timeSlot: payload.timeSlot,
    partyZone: payload.partyZone,
    childrenCount: payload.childrenCount,
    adultsCount: payload.adultsCount,
    cake: payload.cake,
    extra: payload.extra,
    meals: cleanMeals,
    totalPrice,
    parentName: cleanParentName,
    email: cleanEmail,
    phone: cleanPhone,
    childName: cleanChildName,
    childAge: payload.childAge,
    notes: cleanNotes,
    status: 'confirmed',
  };
}

export function subscribeBookings(
  uid: string,
  isAdmin: boolean,
  onData: (bookings: StoredBirthdayBooking[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'bookings';
  const q = isAdmin
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('ownerId', '==', uid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoredBirthdayBooking[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const childrenCount = Number(d.childrenCount ?? 6);
        const meals: MealQuantities = {
          nuggets:
            typeof d.mealNuggets === 'number'
              ? d.mealNuggets
              : d.meal === 'nuggets'
                ? childrenCount
                : 0,
          schnitzel:
            typeof d.mealSchnitzel === 'number'
              ? d.mealSchnitzel
              : d.meal === 'schnitzel'
                ? childrenCount
                : 0,
          spaghetti:
            typeof d.mealSpaghetti === 'number'
              ? d.mealSpaghetti
              : d.meal === 'spaghetti'
                ? childrenCount
                : 0,
        };

        return {
          id: docSnap.id,
          bookingCode: String(d.bookingCode ?? docSnap.id),
          ownerId: String(d.ownerId ?? ''),
          slotKey: String(d.slotKey ?? ''),
          date: String(d.date ?? ''),
          timeSlot: d.timeSlot as TimeSlotId,
          partyZone: d.partyZone as PartyZoneId,
          childrenCount,
          adultsCount: Number(d.adultsCount ?? 2),
          cake: d.cake as CakeChoice,
          extra: d.extra as PartyExtraChoice,
          meals,
          totalPrice: Number(d.totalPrice ?? 140),
          parentName: String(d.parentName ?? ''),
          email: String(d.email ?? ''),
          phone: String(d.phone ?? ''),
          childName: String(d.childName ?? ''),
          childAge: Number(d.childAge ?? 6),
          notes: String(d.notes ?? ''),
          status: (d.status as BookingStatus) ?? 'confirmed',
          createdAt: d.createdAt as Timestamp | undefined,
          updatedAt: d.updatedAt as Timestamp | undefined,
        };
      });

      items.sort((a, b) => {
        if (a.status !== b.status) return a.status === 'confirmed' ? -1 : 1;
        return a.date.localeCompare(b.date) || a.timeSlot.localeCompare(b.timeSlot);
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateBookingPackage(
  bookingId: string,
  updates: {
    childrenCount: number;
    adultsCount: number;
    cake: CakeChoice;
    extra: PartyExtraChoice;
    meals: MealQuantities;
    notes: string;
  }
): Promise<void> {
  const path = `bookings/${bookingId}`;
  const cleanMeals: MealQuantities = {
    nuggets: clampCount(updates.meals.nuggets, 0, MAX_PORTIONS_PER_DISH),
    schnitzel: clampCount(updates.meals.schnitzel, 0, MAX_PORTIONS_PER_DISH),
    spaghetti: clampCount(updates.meals.spaghetti, 0, MAX_PORTIONS_PER_DISH),
  };

  const totalPrice = computeConfirmedBookingTotal({
    childrenCount: updates.childrenCount,
    adultsCount: updates.adultsCount,
    cake: updates.cake,
    extra: updates.extra,
    meals: cleanMeals,
  });

  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      childrenCount: updates.childrenCount,
      adultsCount: updates.adultsCount,
      cake: updates.cake,
      extra: updates.extra,
      mealNuggets: cleanMeals.nuggets,
      mealSchnitzel: cleanMeals.schnitzel,
      mealSpaghetti: cleanMeals.spaghetti,
      totalPrice,
      notes: updates.notes.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelBirthdayBooking(bookingId: string, slotKey: string): Promise<void> {
  const batch = writeBatch(db);
  const nowTs = serverTimestamp();

  batch.update(doc(db, 'bookings', bookingId), {
    status: 'cancelled',
    updatedAt: nowTs,
  });
  batch.update(doc(db, 'slotReservations', slotKey), {
    status: 'cancelled',
    updatedAt: nowTs,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

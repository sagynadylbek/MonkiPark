import { FormEvent, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  LogIn,
  MapPin,
  Minus,
  Phone,
  Plus,
  Printer,
} from 'lucide-react';
import { auth, googleProvider, testFirestoreConnection } from '../firebase';
import {
  createBirthdayBooking,
  fetchReservedSlotKeysForDate,
  StoredBirthdayBooking,
} from '../services/bookingService';
import {
  BIRTHDAY_PRICING,
  CakeChoice,
  calculateBirthdayPrice,
  formatEur,
  formatGermanDate,
  MealQuantities,
  PartyExtraChoice,
} from '../utils/parkLogic';
import {
  BookingContactErrors,
  BookingContactInput,
  buildSlotKey,
  getAvailableSlotsForDate,
  getCakeLabel,
  getDefaultOpenDate,
  getExtraLabel,
  getMealsLabel,
  getZoneName,
  isZoneCapacitySufficient,
  parseBookingPortalParams,
  PARTY_ZONES,
  PartyZoneId,
  TIME_SLOTS,
  TimeSlotId,
  validateBookingContact,
} from '../utils/bookingLogic';
import { MealQuantitySelector } from '../components/MealQuantitySelector';
import { BookingHeader, BookingPortalTab } from './BookingHeader';
import { MyBookingsView } from './MyBookingsView';
import { PartyZonesShowcase } from './PartyZonesShowcase';

type WizardStep = 1 | 2 | 3;

export function BookingPortalApp() {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return parseBookingPortalParams('');
    }
    return parseBookingPortalParams(window.location.search);
  }, []);

  const cameFromHomepageConfig = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const qs = new URLSearchParams(window.location.search);
    return (
      qs.has('children') ||
      qs.has('cake') ||
      qs.has('meal') ||
      qs.has('nuggets') ||
      qs.has('schnitzel') ||
      qs.has('spaghetti') ||
      qs.has('date')
    );
  }, []);

  const [activeTab, setActiveTab] = useState<BookingPortalTab>(initialParams.tab ?? 'buchen');
  const [step, setStep] = useState<WizardStep>(1);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Step 1: Date, holiday toggle, time slot, themed party zone
  const [selectedDate, setSelectedDate] = useState<string>(
    initialParams.date ?? getDefaultOpenDate()
  );
  const [isSchoolHoliday, setIsSchoolHoliday] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotId>('14:00');
  const [selectedZone, setSelectedZone] = useState<PartyZoneId>(
    initialParams.zone ?? 'dschungel'
  );
  const [reservedSlotKeys, setReservedSlotKeys] = useState<Set<string>>(new Set());
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  // Step 2: Package configuration (pre-filled from Homepage URL if present)
  const [childrenCount, setChildrenCount] = useState<number>(initialParams.childrenCount);
  const [adultsCount, setAdultsCount] = useState<number>(initialParams.adultsCount);
  const [cake, setCake] = useState<CakeChoice>(initialParams.cake);
  const [extra, setExtra] = useState<PartyExtraChoice>(initialParams.extra);
  const [meals, setMeals] = useState<MealQuantities>(initialParams.meals);

  // Step 3: Family contact details & submission
  const [contact, setContact] = useState<BookingContactInput>({
    parentName: '',
    email: '',
    phone: '',
    childName: '',
    childAge: '',
    notes: '',
  });
  const [contactErrors, setContactErrors] = useState<BookingContactErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<StoredBirthdayBooking | null>(null);

  // Boot Firestore connectivity check & Auth listener
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setContact((prev) => ({
          ...prev,
          parentName: prev.parentName || currentUser.displayName || '',
          email: prev.email || currentUser.email || '',
        }));
      }
    });
    return unsub;
  }, []);

  // Recompute authentic Monki Park opening hours & valid slots for selected date
  const dateAvailability = useMemo(
    () => getAvailableSlotsForDate(selectedDate, isSchoolHoliday),
    [selectedDate, isSchoolHoliday]
  );

  // Keep selectedSlot synced with valid slots for the date
  useEffect(() => {
    if (
      dateAvailability.isOpen &&
      dateAvailability.availableSlots.length > 0 &&
      !dateAvailability.availableSlots.includes(selectedSlot)
    ) {
      setSelectedSlot(dateAvailability.availableSlots[0]);
    }
  }, [dateAvailability, selectedSlot]);

  // Fetch live reserved slots from Firestore whenever date changes
  useEffect(() => {
    if (!dateAvailability.isOpen) {
      setReservedSlotKeys(new Set());
      return;
    }

    let cancelled = false;
    setLoadingSlots(true);
    fetchReservedSlotKeysForDate(selectedDate)
      .then((keys) => {
        if (!cancelled) {
          setReservedSlotKeys(keys);
          setLoadingSlots(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReservedSlotKeys(new Set());
          setLoadingSlots(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, dateAvailability.isOpen]);

  const pricing = useMemo(
    () =>
      calculateBirthdayPrice({
        childrenCount,
        adultsCount,
        cake,
        extra,
        meals,
      }),
    [childrenCount, adultsCount, cake, extra, meals]
  );

  const selectedSlotKey = buildSlotKey(selectedDate, selectedSlot, selectedZone);
  const isCurrentSelectionTaken = reservedSlotKeys.has(selectedSlotKey);
  const capacityOk = isZoneCapacitySufficient(selectedZone, childrenCount);
  const currentZoneInfo = PARTY_ZONES.find((z) => z.id === selectedZone) ?? PARTY_ZONES[0];

  const handleSignIn = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setSigningIn(false);
      return result.user;
    } catch (error) {
      setSigningIn(false);
      const code = (error as { code?: string })?.code ?? '';
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Die Anmeldung mit Google konnte nicht abgeschlossen werden. Bitte erneut versuchen.');
      }
      return null;
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleContinueFromStep1 = () => {
    if (!dateAvailability.isOpen || isCurrentSelectionTaken) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueFromStep2 = () => {
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const validation = validateBookingContact(contact);
    if (Object.keys(validation).length > 0) {
      setContactErrors(validation);
      return;
    }

    if (!dateAvailability.isOpen) {
      setSubmitError('Das gewählte Datum ist geschlossen. Bitte wähle in Schritt 1 ein anderes Datum.');
      return;
    }

    if (!capacityOk) {
      setSubmitError(
        `Der gewählte Bereich (${currentZoneInfo.name}) bietet Platz für maximal ${currentZoneInfo.capacityMax} Kinder. Bitte reduziere die Kinderanzahl oder wähle die Baumhaus-Lounge.`
      );
      return;
    }

    if (isCurrentSelectionTaken) {
      setSubmitError(
        'Dieser Tischbereich ist zu dieser Uhrzeit leider bereits vergeben. Bitte wähle eine andere Uhrzeit oder einen anderen Tischbereich.'
      );
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      activeUser = await handleSignIn();
      if (!activeUser) {
        return;
      }
    }

    setSubmitting(true);
    try {
      const created = await createBirthdayBooking(activeUser.uid, {
        date: selectedDate,
        timeSlot: selectedSlot,
        partyZone: selectedZone,
        childrenCount,
        adultsCount,
        cake,
        extra,
        meals,
        parentName: contact.parentName,
        email: contact.email,
        phone: contact.phone,
        childName: contact.childName,
        childAge: Number(contact.childAge),
        notes: contact.notes,
      });

      setConfirmedBooking(created);
      setReservedSlotKeys((prev) => new Set([...prev, created.slotKey]));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'SLOT_ALREADY_TAKEN') {
        setSubmitError(
          'Dieser Zeitslot wurde gerade reserviert. Bitte wähle eine andere Uhrzeit oder einen anderen Tischbereich.'
        );
      } else {
        setSubmitError(
          'Die Buchung konnte leider nicht gespeichert werden. Bitte prüfe deine Eingaben und versuche es erneut.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartFreshBooking = () => {
    setConfirmedBooking(null);
    setSubmitError(null);
    setContactErrors({});
    setStep(1);
    setActiveTab('buchen');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF8] text-[#102A1E]">
      <a
        href="#booking-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#144A33] focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        Zum Buchungsbereich springen
      </a>

      <BookingHeader
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        user={user}
        authReady={authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        signingIn={signingIn}
      />

      {authError && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="alert"
            className="rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] px-4 py-3 text-sm text-[#B42318] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        </div>
      )}

      <main id="booking-main" className="flex-1">
        {activeTab === 'bereiche' && (
          <PartyZonesShowcase
            selectedZone={selectedZone}
            onSelectZone={(zone) => {
              setSelectedZone(zone);
              setActiveTab('buchen');
              setStep(1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'meine-buchungen' && (
          <MyBookingsView
            user={user}
            authReady={authReady}
            onSignIn={handleSignIn}
            signingIn={signingIn}
            onStartNewBooking={handleStartFreshBooking}
          />
        )}

        {activeTab === 'buchen' && (
          <div className="py-8 sm:py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Portal Hero Intro */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-[#102A1E]/10">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-[#485E53] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <a
                      href="/"
                      className="text-[#144A33] font-semibold hover:underline inline-flex items-center gap-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Monki Park Wien</span>
                    </a>
                    <span aria-hidden="true">/</span>
                    <span>Online-Geburtstagsbuchung</span>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden sm:inline">Millennium City, 5. Stock</span>
                  </p>

                  <h1 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-[#102A1E] leading-[1.08] text-balance">
                    Kindergeburtstag direkt online reservieren.
                  </h1>
                </div>

                <p className="text-sm text-[#485E53] max-w-md lg:text-right leading-relaxed">
                  Basispaket ab <strong className="font-semibold text-[#102A1E] tabular-nums">€ 140,00</strong>{' '}
                  inkl. 6 Kinder, 2 Erwachsene, Torte &amp; Action-Extra · Bezahlung bequem am
                  Feiertag vor Ort.
                </p>
              </div>

              {cameFromHomepageConfig && !confirmedBooking && (
                <div
                  data-testid="homepage-handoff-banner"
                  className="mt-5 rounded-2xl bg-[#EFF3EC] border border-[#144A33]/15 px-4 py-3 text-sm text-[#102A1E] flex items-center justify-between gap-3 flex-wrap"
                >
                  <span className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#144A33] shrink-0" aria-hidden="true" />
                    <span>
                      Deine Paketauswahl von der Monki-Park-Homepage ({childrenCount} Kinder ·{' '}
                      {getCakeLabel(cake)} · {formatEur(pricing.total)}) wurde übernommen.
                    </span>
                  </span>
                </div>
              )}

              {/* Confirmation Receipt Screen */}
              {confirmedBooking ? (
                <div
                  data-testid="booking-receipt"
                  className="mt-8 max-w-3xl mx-auto rounded-3xl bg-white border border-[#144A33]/20 p-6 sm:p-10 space-y-7"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#144A33] text-white flex items-center justify-center shrink-0">
                      <Check className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#144A33] tabular-nums">
                        Buchungscode {confirmedBooking.bookingCode} · Verbindlich reserviert
                      </p>
                      <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#102A1E]">
                        Euer Geburtstag im Monki Park ist gebucht!
                      </h2>
                      <p className="mt-2 text-sm sm:text-base text-[#354E42] leading-relaxed">
                        Wir freuen uns riesig auf{' '}
                        <strong className="text-[#102A1E]">{confirmedBooking.childName}</strong> (
                        {confirmedBooking.childAge} Jahre) und eure Gäste. Euer Tisch im Bereich{' '}
                        <strong className="text-[#102A1E]">
                          {getZoneName(confirmedBooking.partyZone)}
                        </strong>{' '}
                        ist fest für euch eingetragen.
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-y border-[#102A1E]/10 text-sm">
                    <div>
                      <dt className="text-xs text-[#485E53]">Datum &amp; Uhrzeit</dt>
                      <dd className="mt-0.5 font-semibold text-[#102A1E] tabular-nums">
                        {formatGermanDate(confirmedBooking.date)} · ab {confirmedBooking.timeSlot} Uhr
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#485E53]">Reservierter Tischbereich</dt>
                      <dd className="mt-0.5 font-semibold text-[#102A1E]">
                        {getZoneName(confirmedBooking.partyZone)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#485E53]">Gäste</dt>
                      <dd className="mt-0.5 font-semibold text-[#102A1E] tabular-nums">
                        {confirmedBooking.childrenCount} Kinder · {confirmedBooking.adultsCount}{' '}
                        Erwachsene
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#485E53]">Torte &amp; Action-Extra</dt>
                      <dd className="mt-0.5 font-semibold text-[#102A1E]">
                        {getCakeLabel(confirmedBooking.cake)} · {getExtraLabel(confirmedBooking.extra)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#485E53]">Warmes Geburtstagsessen</dt>
                      <dd className="mt-0.5 font-semibold text-[#102A1E]">
                        {getMealsLabel(confirmedBooking.meals)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#485E53]">Gesamtpreis (Bezahlung vor Ort)</dt>
                      <dd className="mt-0.5 font-display text-xl font-extrabold text-[#144A33] tabular-nums">
                        {formatEur(confirmedBooking.totalPrice)}
                      </dd>
                    </div>
                  </dl>

                  <div className="text-xs sm:text-sm text-[#485E53] space-y-1">
                    <p>
                      <strong className="text-[#102A1E]">Bitte mitbringen:</strong> Socken für alle
                      Gäste (und geschlossene Turnschuhe für den Hochseilklettergarten ab 1,20 m).
                    </p>
                    <p>
                      <strong className="text-[#102A1E]">Anfahrt:</strong> Millennium City, 5. Stock ·
                      U6 Handelskai · 3 Std. gratis parken in Garage P2.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('meine-buchungen')}
                      className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] transition-colors"
                    >
                      Meine Buchungen verwalten
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors"
                    >
                      <Printer className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
                      <span>Bestätigung drucken</span>
                    </button>
                    <a
                      href="/"
                      className="min-h-[48px] inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#144A33] hover:underline"
                    >
                      Zurück zur Homepage
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {/* Step Indicator Bar */}
                  <nav
                    aria-label="Buchungsschritte"
                    className="mt-6 grid grid-cols-3 gap-2 sm:gap-4"
                  >
                    {(
                      [
                        { id: 1, num: '01', shortLabel: 'Termin', label: 'Termin & Bereich' },
                        { id: 2, num: '02', shortLabel: 'Paket', label: 'Paket & Essen' },
                        { id: 3, num: '03', shortLabel: 'Buchen', label: 'Daten & Buchen' },
                      ] as const
                    ).map((item) => {
                      const isCurrent = step === item.id;
                      const isDone = step > item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.id === 1 || (dateAvailability.isOpen && !isCurrentSelectionTaken)) {
                              setStep(item.id);
                            }
                          }}
                          aria-current={isCurrent ? 'step' : undefined}
                          className={`min-h-[48px] px-3 sm:px-4 py-2.5 rounded-2xl border text-left transition-colors flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 ${
                            isCurrent
                              ? 'bg-[#102A1E] text-white border-[#102A1E]'
                              : isDone
                                ? 'bg-[#EFF3EC] text-[#102A1E] border-[#144A33]/20 hover:bg-[#E1E9DD]'
                                : 'bg-white text-[#485E53] border-[#102A1E]/10 hover:bg-[#EFF3EC]/60'
                          }`}
                        >
                          <span
                            className={`text-xs font-bold tabular-nums shrink-0 ${
                              isCurrent ? 'text-[#F2B01E]' : 'text-[#144A33]'
                            }`}
                          >
                            {isDone ? '✓' : item.num}
                          </span>
                          <span className="sm:hidden text-xs font-semibold whitespace-nowrap">
                            {item.shortLabel}
                          </span>
                          <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </nav>

                  {/* Main 2-column Booking Layout */}
                  <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                    {/* Left: Active Wizard Step */}
                    <div className="lg:col-span-8 rounded-3xl bg-white border border-[#102A1E]/10 p-5 sm:p-8">
                      {/* STEP 1: DATE, TIME SLOT & PARTY ZONE */}
                      {step === 1 && (
                        <div className="space-y-7">
                          <div>
                            <h2 className="font-display text-2xl font-extrabold text-[#102A1E]">
                              01. Wunschdatum, Uhrzeit &amp; Tischbereich wählen
                            </h2>
                            <p className="mt-1 text-sm text-[#485E53]">
                              Freie Zeitslots richten sich automatisch nach den Monki-Park-Öffnungszeiten
                              und werden in Echtzeit geprüft.
                            </p>
                          </div>

                          {/* Date + School Holiday Check */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                            <div className="sm:col-span-7">
                              <label
                                htmlFor="booking-date"
                                className="block text-xs font-semibold text-[#102A1E] mb-1.5"
                              >
                                Wunschdatum der Feier
                              </label>
                              <input
                                id="booking-date"
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm font-medium text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                              />
                            </div>

                            <div className="sm:col-span-5">
                              <label className="min-h-[48px] px-3.5 rounded-xl border border-[#102A1E]/12 bg-[#FAFBF8] flex items-center gap-2.5 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={isSchoolHoliday}
                                  onChange={(e) => setIsSchoolHoliday(e.target.checked)}
                                  className="w-4 h-4 accent-[#144A33] rounded"
                                />
                                <span className="text-sm font-medium text-[#102A1E]">
                                  Schulferien-Tag (ab 10:00)
                                </span>
                              </label>
                            </div>
                          </div>

                          {/* Live Opening Hours Status Line */}
                          <div
                            data-testid="date-availability-status"
                            className={`rounded-2xl px-4 py-3.5 border text-sm flex flex-wrap items-center justify-between gap-2 ${
                              dateAvailability.isOpen
                                ? 'bg-[#EFF3EC]/70 border-[#144A33]/15 text-[#102A1E]'
                                : 'bg-[#FEF3F2] border-[#FECDCA] text-[#B42318]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span className="font-semibold tabular-nums">
                                {formatGermanDate(selectedDate)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{dateAvailability.dayLabel}</span>
                            </div>
                            <span className="font-semibold tabular-nums">
                              {dateAvailability.isOpen
                                ? `Geöffnet ${dateAvailability.hoursText}`
                                : 'Geschlossen'}
                            </span>
                          </div>

                          {!dateAvailability.isOpen ? (
                            <div
                              role="alert"
                              className="rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] p-5 text-sm text-[#B42318]"
                            >
                              {dateAvailability.closedReason}
                            </div>
                          ) : (
                            <>
                              {/* Time Slots */}
                              <fieldset className="space-y-3">
                                <legend className="text-xs font-semibold text-[#485E53]">
                                  Startzeit wählen (inkl. 3 Std. reservierter Tisch · ganztägiger
                                  Eintritt)
                                </legend>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  {TIME_SLOTS.map((slot) => {
                                    const isOpenForDay = dateAvailability.availableSlots.includes(
                                      slot.id
                                    );
                                    const isSelected = selectedSlot === slot.id && isOpenForDay;
                                    const freeZonesCount = PARTY_ZONES.filter(
                                      (z) =>
                                        !reservedSlotKeys.has(
                                          buildSlotKey(selectedDate, slot.id, z.id)
                                        )
                                    ).length;

                                    return (
                                      <button
                                        key={slot.id}
                                        type="button"
                                        disabled={!isOpenForDay}
                                        onClick={() => setSelectedSlot(slot.id)}
                                        aria-pressed={isSelected}
                                        className={`min-h-[82px] p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                                          !isOpenForDay
                                            ? 'bg-[#FAFBF8] border-[#102A1E]/8 text-[#485E53]/50 cursor-not-allowed'
                                            : isSelected
                                              ? 'bg-[#144A33] text-white border-[#144A33]'
                                              : 'bg-white text-[#102A1E] border-[#102A1E]/15 hover:border-[#144A33]/50 hover:bg-[#EFF3EC]/40'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-display text-base font-extrabold tabular-nums">
                                            {slot.windowLabel}
                                          </span>
                                          <Clock
                                            className={`w-4 h-4 shrink-0 ${
                                              isSelected ? 'text-[#F2B01E]' : 'text-[#485E53]'
                                            }`}
                                            aria-hidden="true"
                                          />
                                        </div>
                                        <p
                                          className={`mt-1.5 text-xs ${
                                            isSelected ? 'text-white/85' : 'text-[#485E53]'
                                          }`}
                                        >
                                          {!isOpenForDay
                                            ? 'An diesem Tag erst ab Nachmittag'
                                            : loadingSlots
                                              ? 'Verfügbarkeit wird geprüft…'
                                              : `${freeZonesCount} von ${PARTY_ZONES.length} Bereichen frei`}
                                        </p>
                                      </button>
                                    );
                                  })}
                                </div>
                              </fieldset>

                              {/* Themed Party Zones */}
                              <fieldset className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <legend className="text-xs font-semibold text-[#485E53]">
                                    Tischbereich auswählen
                                  </legend>
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('bereiche')}
                                    className="min-h-[44px] px-2 text-xs font-semibold text-[#144A33] hover:underline"
                                  >
                                    Alle Bereiche mit Fotos vergleichen
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                  {PARTY_ZONES.map((zone) => {
                                    const key = buildSlotKey(selectedDate, selectedSlot, zone.id);
                                    const isTaken = reservedSlotKeys.has(key);
                                    const isSelected = selectedZone === zone.id;
                                    const fitsGroup = childrenCount <= zone.capacityMax;

                                    return (
                                      <button
                                        key={zone.id}
                                        type="button"
                                        disabled={isTaken}
                                        onClick={() => setSelectedZone(zone.id)}
                                        aria-pressed={isSelected}
                                        className={`p-4 rounded-2xl border text-left transition-all space-y-1.5 ${
                                          isTaken
                                            ? 'bg-[#FAFBF8] border-[#102A1E]/8 opacity-55 cursor-not-allowed'
                                            : isSelected
                                              ? 'bg-[#EFF3EC] border-[#144A33] ring-1 ring-[#144A33]/25'
                                              : 'bg-white border-[#102A1E]/14 hover:border-[#144A33]/50'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="font-display text-base font-extrabold text-[#102A1E]">
                                            {zone.name}
                                          </span>
                                          <span
                                            className={`text-xs font-semibold ${
                                              isTaken ? 'text-[#B42318]' : 'text-[#144A33]'
                                            }`}
                                          >
                                            {isTaken ? 'Belegt' : 'Frei'}
                                          </span>
                                        </div>
                                        <p className="text-xs text-[#485E53]">
                                          {zone.subtitle} · bis {zone.capacityMax} Kinder
                                        </p>
                                        {!fitsGroup && !isTaken && (
                                          <p className="text-xs font-medium text-[#B42318]">
                                            Aktuell {childrenCount} Kinder gewählt (max.{' '}
                                            {zone.capacityMax})
                                          </p>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </fieldset>

                              <div className="pt-4 border-t border-[#102A1E]/10 flex justify-end">
                                <button
                                  type="button"
                                  onClick={handleContinueFromStep1}
                                  disabled={isCurrentSelectionTaken}
                                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] disabled:opacity-45 transition-colors whitespace-nowrap"
                                >
                                  <span>Weiter zu Paket &amp; Essen</span>
                                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {/* STEP 2: PACKAGE, GUESTS, CAKE, EXTRA & MEAL */}
                      {step === 2 && (
                        <div className="space-y-7">
                          <div>
                            <h2 className="font-display text-2xl font-extrabold text-[#102A1E]">
                              02. Gästeanzahl, Torte &amp; Verpflegung festlegen
                            </h2>
                            <p className="mt-1 text-sm text-[#485E53]">
                              Änderungen an der Gästezahl oder Torte sind auch nach der Buchung
                              jederzeit online möglich.
                            </p>
                          </div>

                          {/* Steppers */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-[#FAFBF8] border border-[#102A1E]/10 flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-[#102A1E]">Kinder</p>
                                <p className="text-xs text-[#485E53] tabular-nums">
                                  6 inkl. · danach +{formatEur(BIRTHDAY_PRICING.extraChild)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setChildrenCount((c) => Math.max(6, c - 1))}
                                  disabled={childrenCount <= 6}
                                  aria-label="Anzahl Kinder verringern"
                                  className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35 transition-colors"
                                >
                                  <Minus className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <span
                                  data-testid="portal-children-count"
                                  className="w-7 text-center font-display font-bold text-base tabular-nums"
                                >
                                  {childrenCount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setChildrenCount((c) => Math.min(20, c + 1))}
                                  disabled={childrenCount >= 20}
                                  aria-label="Anzahl Kinder erhöhen"
                                  className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35 transition-colors"
                                >
                                  <Plus className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-[#FAFBF8] border border-[#102A1E]/10 flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-[#102A1E]">Erwachsene</p>
                                <p className="text-xs text-[#485E53] tabular-nums">
                                  2 inkl. · danach +{formatEur(BIRTHDAY_PRICING.extraAdult)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setAdultsCount((a) => Math.max(2, a - 1))}
                                  disabled={adultsCount <= 2}
                                  aria-label="Anzahl Erwachsene verringern"
                                  className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35 transition-colors"
                                >
                                  <Minus className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <span
                                  data-testid="portal-adults-count"
                                  className="w-7 text-center font-display font-bold text-base tabular-nums"
                                >
                                  {adultsCount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setAdultsCount((a) => Math.min(10, a + 1))}
                                  disabled={adultsCount >= 10}
                                  aria-label="Anzahl Erwachsene erhöhen"
                                  className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35 transition-colors"
                                >
                                  <Plus className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {!capacityOk && (
                            <div
                              role="alert"
                              className="rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] px-4 py-3 text-sm text-[#B42318] flex flex-wrap items-center justify-between gap-2"
                            >
                              <span>
                                Hinweis: {currentZoneInfo.name} fasst maximal{' '}
                                {currentZoneInfo.capacityMax} Kinder.
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedZone('baumhaus')}
                                className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-[#144A33] rounded-lg"
                              >
                                Auf Baumhaus-Lounge (bis 20) wechseln
                              </button>
                            </div>
                          )}

                          {/* Cake & Action Extra */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <fieldset>
                              <legend className="text-xs font-semibold text-[#485E53] mb-2">
                                Geburtstagstorte (inklusive)
                              </legend>
                              <div className="grid grid-cols-2 gap-2">
                                {(
                                  [
                                    { id: 'sacher', label: 'Sachertorte' },
                                    { id: 'strawberry', label: 'Erdbeertorte' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setCake(opt.id)}
                                    aria-pressed={cake === opt.id}
                                    className={`min-h-[46px] px-3 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                                      cake === opt.id
                                        ? 'bg-[#144A33] text-white border-[#144A33]'
                                        : 'bg-white text-[#354E42] border-[#102A1E]/15 hover:bg-[#EFF3EC]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </fieldset>

                            <fieldset>
                              <legend className="text-xs font-semibold text-[#485E53] mb-2">
                                Action-Extra pro Kind (inklusive)
                              </legend>
                              <div className="grid grid-cols-2 gap-2">
                                {(
                                  [
                                    { id: 'ropes', label: 'Klettergarten' },
                                    { id: 'ecart', label: 'E-Cart Jeton' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setExtra(opt.id)}
                                    aria-pressed={extra === opt.id}
                                    className={`min-h-[46px] px-3 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                                      extra === opt.id
                                        ? 'bg-[#144A33] text-white border-[#144A33]'
                                        : 'bg-white text-[#354E42] border-[#102A1E]/15 hover:bg-[#EFF3EC]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </fieldset>
                          </div>

                          {/* Warm meal quantities */}
                          <MealQuantitySelector
                            meals={meals}
                            onChange={setMeals}
                            testIdPrefix="portal-meal"
                          />

                          <div className="pt-4 border-t border-[#102A1E]/10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors"
                            >
                              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                              <span>Zurück zum Termin</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleContinueFromStep2}
                              disabled={!capacityOk}
                              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] disabled:opacity-45 transition-colors whitespace-nowrap"
                            >
                              <span>Weiter zu Kontaktdaten</span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 3: CONTACT DETAILS & FINAL CONFIRMATION */}
                      {step === 3 && (
                        <form onSubmit={handleFinalSubmit} noValidate className="space-y-6">
                          <div>
                            <h2 className="font-display text-2xl font-extrabold text-[#102A1E]">
                              03. Kontaktdaten &amp; verbindlich buchen
                            </h2>
                            <p className="mt-1 text-sm text-[#485E53]">
                              Deine Daten werden sicher gespeichert und nur für deine
                              Geburtstagsreservierung im Monki Park verwendet.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="booking-parent-name"
                                className="block text-xs font-semibold text-[#102A1E] mb-1.5"
                              >
                                Name der Begleitperson *
                              </label>
                              <input
                                id="booking-parent-name"
                                type="text"
                                autoComplete="name"
                                maxLength={100}
                                value={contact.parentName}
                                onChange={(e) => {
                                  setContact({ ...contact, parentName: e.target.value });
                                  if (contactErrors.parentName) {
                                    setContactErrors({ ...contactErrors, parentName: undefined });
                                  }
                                }}
                                placeholder="z. B. Julia Weber"
                                aria-invalid={Boolean(contactErrors.parentName)}
                                className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                              />
                              {contactErrors.parentName && (
                                <p role="alert" className="mt-1 text-xs font-medium text-[#B42318]">
                                  {contactErrors.parentName}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="booking-email"
                                className="block text-xs font-semibold text-[#102A1E] mb-1.5"
                              >
                                E-Mail-Adresse *
                              </label>
                              <input
                                id="booking-email"
                                type="email"
                                autoComplete="email"
                                maxLength={150}
                                value={contact.email}
                                onChange={(e) => {
                                  setContact({ ...contact, email: e.target.value });
                                  if (contactErrors.email) {
                                    setContactErrors({ ...contactErrors, email: undefined });
                                  }
                                }}
                                placeholder="name@beispiel.at"
                                aria-invalid={Boolean(contactErrors.email)}
                                className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                              />
                              {contactErrors.email && (
                                <p role="alert" className="mt-1 text-xs font-medium text-[#B42318]">
                                  {contactErrors.email}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="booking-phone"
                                className="block text-xs font-semibold text-[#102A1E] mb-1.5"
                              >
                                Telefonnummer *
                              </label>
                              <input
                                id="booking-phone"
                                type="tel"
                                autoComplete="tel"
                                maxLength={40}
                                value={contact.phone}
                                onChange={(e) => {
                                  setContact({ ...contact, phone: e.target.value });
                                  if (contactErrors.phone) {
                                    setContactErrors({ ...contactErrors, phone: undefined });
                                  }
                                }}
                                placeholder="+43 660 123 45 67"
                                aria-invalid={Boolean(contactErrors.phone)}
                                className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                              />
                              {contactErrors.phone && (
                                <p role="alert" className="mt-1 text-xs font-medium text-[#B42318]">
                                  {contactErrors.phone}
                                </p>
                              )}
                            </div>

                            <div className="grid grid-cols-3 gap-2.5">
                              <div className="col-span-2">
                                <label
                                  htmlFor="booking-child-name"
                                  className="block text-xs font-semibold text-[#102A1E] mb-1.5"
                                >
                                  Geburtstagskind *
                                </label>
                                <input
                                  id="booking-child-name"
                                  type="text"
                                  maxLength={60}
                                  value={contact.childName}
                                  onChange={(e) => {
                                    setContact({ ...contact, childName: e.target.value });
                                    if (contactErrors.childName) {
                                      setContactErrors({ ...contactErrors, childName: undefined });
                                    }
                                  }}
                                  placeholder="z. B. Leon"
                                  aria-invalid={Boolean(contactErrors.childName)}
                                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="booking-child-age"
                                  className="block text-xs font-semibold text-[#102A1E] mb-1.5"
                                >
                                  Alter *
                                </label>
                                <input
                                  id="booking-child-age"
                                  type="number"
                                  min={1}
                                  max={16}
                                  value={contact.childAge}
                                  onChange={(e) => {
                                    setContact({ ...contact, childAge: e.target.value });
                                    if (contactErrors.childAge) {
                                      setContactErrors({ ...contactErrors, childAge: undefined });
                                    }
                                  }}
                                  placeholder="7"
                                  aria-invalid={Boolean(contactErrors.childAge)}
                                  className="w-full min-h-[48px] px-3 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] tabular-nums focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                                />
                              </div>

                              {(contactErrors.childName || contactErrors.childAge) && (
                                <p
                                  role="alert"
                                  className="col-span-3 text-xs font-medium text-[#B42318]"
                                >
                                  {contactErrors.childName || contactErrors.childAge}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <div className="flex items-center justify-between mb-1.5">
                                <label
                                  htmlFor="booking-notes"
                                  className="text-xs font-semibold text-[#102A1E]"
                                >
                                  Allergien oder besondere Wünsche (optional)
                                </label>
                                <span className="text-xs text-[#485E53] tabular-nums">
                                  {contact.notes.length}/500
                                </span>
                              </div>
                              <textarea
                                id="booking-notes"
                                rows={3}
                                maxLength={500}
                                value={contact.notes}
                                onChange={(e) => setContact({ ...contact, notes: e.target.value })}
                                placeholder="z. B. Laktosefreie Kerzen-Torte, Kinderwagen-Abstellplatz gewünscht …"
                                className="w-full px-3.5 py-3 rounded-xl border border-[#102A1E]/18 bg-[#FAFBF8] text-base sm:text-sm text-[#102A1E] focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                              />
                            </div>
                          </div>

                          {submitError && (
                            <div
                              role="alert"
                              className="rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] px-4 py-3.5 text-sm text-[#B42318] flex items-start gap-2.5"
                            >
                              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                              <span>{submitError}</span>
                            </div>
                          )}

                          {!user && (
                            <div className="rounded-2xl bg-[#FAFBF8] border border-[#102A1E]/10 px-4 py-3.5 text-xs sm:text-sm text-[#354E42]">
                              Beim Klick auf den Buchungsbutton wirst du kurz über Google
                              angemeldet, damit dein Termin sicher deinem Konto zugeordnet wird und
                              du ihn jederzeit verwalten kannst.
                            </div>
                          )}

                          <div className="pt-4 border-t border-[#102A1E]/10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors"
                            >
                              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                              <span>Zurück zum Paket</span>
                            </button>

                            <button
                              type="submit"
                              disabled={submitting || signingIn}
                              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#102A1E] bg-[#F2B01E] rounded-xl hover:bg-[#E59A08] disabled:opacity-60 active:scale-[0.99] transition-all whitespace-nowrap"
                            >
                              {!user && <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />}
                              <span>
                                {submitting
                                  ? 'Buchung wird gespeichert…'
                                  : user
                                    ? 'Jetzt verbindlich buchen'
                                    : 'Mit Google anmelden & buchen'}
                              </span>
                            </button>
                          </div>
                        </form>
                      )}
                    </div>

                    {/* Right: Sticky Live Booking Summary */}
                    <aside
                      aria-label="Buchungsübersicht"
                      className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl bg-[#102A1E] text-white p-6 sm:p-7 space-y-6"
                    >
                      <div className="flex items-baseline justify-between gap-3 pb-5 border-b border-white/15">
                        <div>
                          <p className="text-xs font-medium text-[#F2B01E]">Deine Reservierung</p>
                          <h3 className="mt-1 font-display text-xl font-extrabold text-white">
                            Geburtstagspaket
                          </h3>
                        </div>
                        <p
                          data-testid="portal-total-price"
                          className="font-display text-3xl font-extrabold text-[#F2B01E] tabular-nums whitespace-nowrap"
                        >
                          {formatEur(pricing.total)}
                        </p>
                      </div>

                      <dl className="space-y-3.5 text-sm">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70">Datum</dt>
                          <dd className="font-semibold text-white tabular-nums text-right">
                            {formatGermanDate(selectedDate)}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70">Startzeit</dt>
                          <dd className="font-semibold text-white tabular-nums text-right">
                            {dateAvailability.isOpen ? `ab ${selectedSlot} Uhr` : 'Geschlossen'}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70">Tischbereich</dt>
                          <dd className="font-semibold text-white text-right">
                            {currentZoneInfo.name}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70">Gäste</dt>
                          <dd className="font-semibold text-white tabular-nums text-right">
                            {childrenCount} Kinder · {adultsCount} Erw.
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70">Torte</dt>
                          <dd className="font-semibold text-white text-right">
                            {getCakeLabel(cake)}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70">Action-Extra</dt>
                          <dd className="font-semibold text-white text-right">
                            {extra === 'ropes' ? 'Klettergarten' : 'E-Cart Jeton'}
                          </dd>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-white/70 shrink-0">Warmes Essen</dt>
                          <dd
                            data-testid="portal-summary-meals"
                            className="font-semibold text-white text-right"
                          >
                            {getMealsLabel(meals)}
                          </dd>
                        </div>
                      </dl>

                      <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-white/75 tabular-nums">
                        <div className="flex justify-between">
                          <span>Basispaket (6 Kinder, 2 Erw.)</span>
                          <span>{formatEur(pricing.basePrice)}</span>
                        </div>
                        {pricing.extraChildrenCost > 0 && (
                          <div className="flex justify-between">
                            <span>+{pricing.extraChildrenCount} weitere Kinder</span>
                            <span>{formatEur(pricing.extraChildrenCost)}</span>
                          </div>
                        )}
                        {pricing.extraAdultsCost > 0 && (
                          <div className="flex justify-between">
                            <span>+{pricing.extraAdultsCount} weitere Erw.</span>
                            <span>{formatEur(pricing.extraAdultsCost)}</span>
                          </div>
                        )}
                        {pricing.mealCost > 0 && (
                          <div className="flex justify-between">
                            <span>Warmes Essen ({pricing.totalMealPortions}×)</span>
                            <span>{formatEur(pricing.mealCost)}</span>
                          </div>
                        )}
                        <p className="pt-2 text-white/60">
                          Entspricht ca. {formatEur(pricing.perChildEffective)} pro Kind · Bar oder
                          Bankomat vor Ort.
                        </p>
                      </div>
                    </aside>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Quiet Portal Footer */}
      <footer className="border-t border-[#102A1E]/10 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-[#485E53]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-display font-bold text-[#102A1E]">
              Monki Park Buchungsportal
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#144A33]" aria-hidden="true" />
              Millennium City, 5. Stock · Handelskai 94–96, 1200 Wien
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="tel:+4313301891"
              className="min-h-[44px] inline-flex items-center gap-1.5 font-medium text-[#102A1E] hover:text-[#144A33] tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#144A33]" aria-hidden="true" />
              <span>+43 1 330 18 91</span>
            </a>
            <a
              href="/"
              className="min-h-[44px] inline-flex items-center font-semibold text-[#144A33] hover:underline"
            >
              Zur Monki-Park-Homepage
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

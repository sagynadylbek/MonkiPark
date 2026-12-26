import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Calendar, Check, LogIn, Minus, Pencil, Plus, ShieldCheck, X } from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';
import {
  cancelBirthdayBooking,
  StoredBirthdayBooking,
  subscribeBookings,
  updateBookingPackage,
} from '../services/bookingService';
import {
  CakeChoice,
  calculateBirthdayPrice,
  formatEur,
  formatGermanDate,
  MealQuantities,
  PartyExtraChoice,
} from '../utils/parkLogic';
import {
  getCakeLabel,
  getExtraLabel,
  getMealsLabel,
  getZoneName,
  PARTY_ZONES,
} from '../utils/bookingLogic';
import { MealQuantitySelector } from '../components/MealQuantitySelector';

interface MyBookingsViewProps {
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  signingIn: boolean;
  onStartNewBooking: () => void;
}

export function MyBookingsView({
  user,
  authReady,
  onSignIn,
  signingIn,
  onStartNewBooking,
}: MyBookingsViewProps) {
  const isAdmin = Boolean(user?.email === ADMIN_EMAIL && user?.emailVerified);
  const [adminScope, setAdminScope] = useState<'own' | 'all'>('own');
  const [bookings, setBookings] = useState<StoredBirthdayBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    childrenCount: number;
    adultsCount: number;
    cake: CakeChoice;
    extra: PartyExtraChoice;
    meals: MealQuantities;
    notes: string;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const uid = user?.uid ?? null;
  const queryAll = isAdmin && adminScope === 'all';

  useEffect(() => {
    if (!authReady || !uid) {
      setBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    const unsubscribe = subscribeBookings(
      uid,
      queryAll,
      (items) => {
        setBookings(items);
        setLoading(false);
      },
      () => {
        setLoadError('Buchungen konnten momentan nicht geladen werden. Bitte versuche es erneut.');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [authReady, uid, queryAll]);

  const startEdit = (booking: StoredBirthdayBooking) => {
    setActionMessage(null);
    setConfirmCancelId(null);
    setEditingId(booking.id);
    setEditDraft({
      childrenCount: booking.childrenCount,
      adultsCount: booking.adultsCount,
      cake: booking.cake,
      extra: booking.extra,
      meals: { ...booking.meals },
      notes: booking.notes,
    });
  };

  const handleSaveEdit = async (booking: StoredBirthdayBooking) => {
    if (!editDraft) return;
    setSavingId(booking.id);
    setActionMessage(null);
    try {
      await updateBookingPackage(booking.id, editDraft);
      setEditingId(null);
      setEditDraft(null);
      setActionMessage(`Änderungen für Buchung ${booking.bookingCode} wurden gespeichert.`);
    } catch {
      setLoadError('Die Änderungen konnten nicht gespeichert werden.');
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmCancel = async (booking: StoredBirthdayBooking) => {
    setCancellingId(booking.id);
    setActionMessage(null);
    try {
      await cancelBirthdayBooking(booking.id, booking.slotKey);
      setConfirmCancelId(null);
      setActionMessage(
        `Buchung ${booking.bookingCode} wurde storniert. Der Termin ist wieder freigegeben.`
      );
    } catch {
      setLoadError('Die Stornierung konnte nicht abgeschlossen werden.');
    } finally {
      setCancellingId(null);
    }
  };

  if (!authReady) {
    return (
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-[#102A1E]/10 p-8 text-center text-sm text-[#485E53]">
            Anmeldestatus wird geprüft…
          </div>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section aria-labelledby="meine-buchungen-heading" className="py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-[#102A1E]/10 p-7 sm:p-10 space-y-6">
            <div>
              <p className="text-sm font-medium text-[#144A33]">Persönliche Buchungsverwaltung</p>
              <h1
                id="meine-buchungen-heading"
                className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[#102A1E] text-balance"
              >
                Deine Monki-Park-Geburtstage auf einen Blick.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#354E42] leading-relaxed">
                Melde dich mit deinem Google-Konto an, um alle bestätigten Geburtstagsbuchungen
                einzusehen, die Kinderanzahl oder Torte nachträglich anzupassen oder einen Termin
                kostenlos zu stornieren.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{signingIn ? 'Anmeldung läuft…' : 'Mit Google anmelden'}</span>
              </button>
              <button
                type="button"
                onClick={onStartNewBooking}
                className="min-h-[48px] inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors whitespace-nowrap"
              >
                Neuen Geburtstag buchen
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const activeCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <section aria-labelledby="meine-buchungen-heading" className="py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#144A33] flex items-center gap-2">
              <span>Angemeldet als {user.email}</span>
              {isAdmin && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#102A1E] font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
                    Park-Verwaltung
                  </span>
                </>
              )}
            </p>
            <h1
              id="meine-buchungen-heading"
              className="mt-1.5 font-display text-2xl sm:text-4xl font-extrabold text-[#102A1E] tracking-tight"
            >
              {queryAll ? 'Alle Geburtstagsbuchungen' : 'Meine Geburtstagsbuchungen'}
            </h1>
            <p className="mt-1 text-sm text-[#485E53] tabular-nums">
              {activeCount} aktive {activeCount === 1 ? 'Buchung' : 'Buchungen'} · {bookings.length}{' '}
              gesamt
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <div
                role="tablist"
                aria-label="Buchungsansicht wählen"
                className="inline-flex items-center p-1 bg-[#EFF3EC] rounded-xl"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminScope === 'own'}
                  onClick={() => setAdminScope('own')}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    adminScope === 'own'
                      ? 'bg-white text-[#102A1E] shadow-sm'
                      : 'text-[#485E53] hover:text-[#102A1E]'
                  }`}
                >
                  Meine Buchungen
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={adminScope === 'all'}
                  onClick={() => setAdminScope('all')}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    adminScope === 'all'
                      ? 'bg-white text-[#102A1E] shadow-sm'
                      : 'text-[#485E53] hover:text-[#102A1E]'
                  }`}
                >
                  Alle Park-Termine
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onStartNewBooking}
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] transition-colors whitespace-nowrap"
            >
              Neuen Termin buchen
            </button>
          </div>
        </div>

        {actionMessage && (
          <div
            role="status"
            className="rounded-2xl bg-[#EFF3EC] border border-[#144A33]/20 px-4 py-3.5 text-sm text-[#102A1E] flex items-center gap-2.5"
          >
            <Check className="w-4 h-4 text-[#144A33] shrink-0" aria-hidden="true" />
            <span>{actionMessage}</span>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] px-4 py-3.5 text-sm text-[#B42318]"
          >
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl bg-white border border-[#102A1E]/10 p-10 text-center text-sm text-[#485E53]">
            Deine Buchungen werden geladen…
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#102A1E]/10 p-8 sm:p-12 text-center space-y-4">
            <Calendar className="w-8 h-8 text-[#144A33] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#102A1E]">
              Noch keine Geburtstagsbuchungen vorhanden
            </h2>
            <p className="text-sm text-[#485E53] max-w-md mx-auto">
              Wähle euren Wunschtermin, Tischbereich und Torte direkt im Buchungsassistenten – euer
              Platz im Monki Park wird sofort verbindlich reserviert.
            </p>
            <button
              type="button"
              onClick={onStartNewBooking}
              className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#102A1E] bg-[#F2B01E] rounded-xl hover:bg-[#E59A08] transition-colors"
            >
              Jetzt ersten Termin buchen
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const isEditing = editingId === booking.id && editDraft !== null;
              const isConfirmingCancel = confirmCancelId === booking.id;
              const zoneCap = PARTY_ZONES.find((z) => z.id === booking.partyZone)?.capacityMax ?? 20;
              const draftTotal = editDraft ? calculateBirthdayPrice(editDraft).total : booking.totalPrice;

              return (
                <article
                  key={booking.id}
                  data-testid={`booking-card-${booking.bookingCode}`}
                  className={`rounded-3xl bg-white border p-6 sm:p-7 space-y-5 ${
                    booking.status === 'cancelled'
                      ? 'border-[#102A1E]/10 opacity-75'
                      : 'border-[#102A1E]/12'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#102A1E]/10">
                    <div>
                      <p className="text-xs font-semibold flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                        <span className="text-[#144A33]">{booking.bookingCode}</span>
                        <span aria-hidden="true" className="text-[#485E53]">
                          ·
                        </span>
                        <span
                          className={
                            booking.status === 'confirmed' ? 'text-[#144A33]' : 'text-[#B42318]'
                          }
                        >
                          {booking.status === 'confirmed' ? 'Bestätigt' : 'Storniert'}
                        </span>
                        {queryAll && (
                          <>
                            <span aria-hidden="true" className="text-[#485E53]">
                              ·
                            </span>
                            <span className="text-[#485E53]">
                              {booking.parentName} ({booking.phone})
                            </span>
                          </>
                        )}
                      </p>
                      <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#102A1E]">
                        Geburtstag von {booking.childName} ({booking.childAge} Jahre)
                      </h2>
                      <p className="mt-1 text-sm text-[#354E42] tabular-nums">
                        {formatGermanDate(booking.date)} · ab {booking.timeSlot} Uhr ·{' '}
                        {getZoneName(booking.partyZone)}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs text-[#485E53]">Gesamtbetrag (vor Ort)</p>
                      <p className="font-display text-2xl font-extrabold text-[#144A33] tabular-nums whitespace-nowrap">
                        {formatEur(isEditing ? draftTotal : booking.totalPrice)}
                      </p>
                    </div>
                  </div>

                  {isEditing && editDraft ? (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="p-4 rounded-xl bg-[#FAFBF8] border border-[#102A1E]/10 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#102A1E]">Kinder</p>
                            <p className="text-xs text-[#485E53] tabular-nums">
                              6 bis {zoneCap} (Bereichslimit)
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft({
                                  ...editDraft,
                                  childrenCount: Math.max(6, editDraft.childrenCount - 1),
                                })
                              }
                              disabled={editDraft.childrenCount <= 6}
                              aria-label="Kinderanzahl verringern"
                              className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span className="w-7 text-center font-display font-bold tabular-nums">
                              {editDraft.childrenCount}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft({
                                  ...editDraft,
                                  childrenCount: Math.min(zoneCap, editDraft.childrenCount + 1),
                                })
                              }
                              disabled={editDraft.childrenCount >= zoneCap}
                              aria-label="Kinderanzahl erhöhen"
                              className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <div className="p-4 rounded-xl bg-[#FAFBF8] border border-[#102A1E]/10 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#102A1E]">Erwachsene</p>
                            <p className="text-xs text-[#485E53] tabular-nums">2 bis 10 Personen</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft({
                                  ...editDraft,
                                  adultsCount: Math.max(2, editDraft.adultsCount - 1),
                                })
                              }
                              disabled={editDraft.adultsCount <= 2}
                              aria-label="Erwachsene verringern"
                              className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span className="w-7 text-center font-display font-bold tabular-nums">
                              {editDraft.adultsCount}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setEditDraft({
                                  ...editDraft,
                                  adultsCount: Math.min(10, editDraft.adultsCount + 1),
                                })
                              }
                              disabled={editDraft.adultsCount >= 10}
                              aria-label="Erwachsene erhöhen"
                              className="w-11 h-11 inline-flex items-center justify-center rounded-xl border border-[#102A1E]/15 bg-white hover:bg-[#EFF3EC] disabled:opacity-35"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label
                            htmlFor={`edit-cake-${booking.id}`}
                            className="block text-xs font-semibold text-[#485E53] mb-1.5"
                          >
                            Geburtstagstorte
                          </label>
                          <select
                            id={`edit-cake-${booking.id}`}
                            value={editDraft.cake}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, cake: e.target.value as CakeChoice })
                            }
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#102A1E]/15 bg-white text-base sm:text-sm"
                          >
                            <option value="sacher">Sachertorte</option>
                            <option value="strawberry">Erdbeertorte</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-extra-${booking.id}`}
                            className="block text-xs font-semibold text-[#485E53] mb-1.5"
                          >
                            Action-Extra
                          </label>
                          <select
                            id={`edit-extra-${booking.id}`}
                            value={editDraft.extra}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                extra: e.target.value as PartyExtraChoice,
                              })
                            }
                            className="w-full min-h-[46px] px-3 rounded-xl border border-[#102A1E]/15 bg-white text-base sm:text-sm"
                          >
                            <option value="ropes">Hochseilklettergarten</option>
                            <option value="ecart">E-Cart Jeton</option>
                          </select>
                        </div>
                      </div>

                      <MealQuantitySelector
                        meals={editDraft.meals}
                        onChange={(nextMeals) => setEditDraft({ ...editDraft, meals: nextMeals })}
                        testIdPrefix={`edit-meal-${booking.id}`}
                      />

                      <div>
                        <label
                          htmlFor={`edit-notes-${booking.id}`}
                          className="block text-xs font-semibold text-[#485E53] mb-1.5"
                        >
                          Hinweise &amp; Allergien (max. 500 Zeichen)
                        </label>
                        <textarea
                          id={`edit-notes-${booking.id}`}
                          rows={2}
                          maxLength={500}
                          value={editDraft.notes}
                          onChange={(e) => setEditDraft({ ...editDraft, notes: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#102A1E]/15 bg-[#FAFBF8] text-base sm:text-sm focus:bg-white focus:outline-2 focus:outline-[#144A33]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(booking)}
                          disabled={savingId === booking.id}
                          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] disabled:opacity-60"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>{savingId === booking.id ? 'Speichert…' : 'Änderungen speichern'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditDraft(null);
                          }}
                          className="min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#354E42] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD]"
                        >
                          Abbrechen
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-[#485E53]">Gäste</dt>
                          <dd className="mt-0.5 font-semibold text-[#102A1E] tabular-nums">
                            {booking.childrenCount} Kinder · {booking.adultsCount} Erwachsene
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#485E53]">Torte &amp; Action-Extra</dt>
                          <dd className="mt-0.5 font-semibold text-[#102A1E]">
                            {getCakeLabel(booking.cake)} · {getExtraLabel(booking.extra)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#485E53]">Warmes Essen</dt>
                          <dd className="mt-0.5 font-semibold text-[#102A1E]">
                            {getMealsLabel(booking.meals)}
                          </dd>
                        </div>
                      </dl>

                      {booking.notes && (
                        <p className="text-xs sm:text-sm text-[#354E42] bg-[#FAFBF8] rounded-xl px-4 py-3 border border-[#102A1E]/8">
                          <strong className="font-semibold text-[#102A1E]">Hinweis:</strong>{' '}
                          {booking.notes}
                        </p>
                      )}

                      {booking.status === 'confirmed' && (
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => startEdit(booking)}
                            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors"
                          >
                            <Pencil className="w-4 h-4 text-[#144A33]" aria-hidden="true" />
                            <span>Paket anpassen</span>
                          </button>

                          {isConfirmingCancel ? (
                            <div className="flex flex-wrap items-center gap-2 bg-[#FEF3F2] border border-[#FECDCA] rounded-xl px-3.5 py-2">
                              <span className="text-xs sm:text-sm font-medium text-[#B42318]">
                                Termin wirklich stornieren?
                              </span>
                              <button
                                type="button"
                                onClick={() => handleConfirmCancel(booking)}
                                disabled={cancellingId === booking.id}
                                className="min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-[#B42318] rounded-lg hover:bg-[#912018] disabled:opacity-60"
                              >
                                {cancellingId === booking.id ? 'Storniert…' : 'Ja, stornieren'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#354E42] bg-white rounded-lg border border-[#102A1E]/15"
                              >
                                Behalten
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(booking.id)}
                              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] rounded-xl transition-colors"
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                              <span>Termin stornieren</span>
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

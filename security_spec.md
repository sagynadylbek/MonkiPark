# Monki Park Birthday Booking System — Security Specification

## 1. Data Invariants

1. **PII Isolation**: `/bookings/{bookingId}` contains parent contact PII (`parentName`, `email`, `phone`, `childName`, `notes`) and MUST ONLY be readable (`get` and `list`) by `ownerId == request.auth.uid` or verified park admins (`isAdmin()`).
2. **Public Availability Without PII**: `/slotReservations/{slotKey}` stores ONLY non-PII slot lock metadata (`date`, `timeSlot`, `partyZone`, `status`, `bookingId`, `ownerId`, timestamps) so visitors can view booked time slots without leaking customer PII.
3. **Atomic Double-Booking Prevention**: Every `/bookings/{bookingId}` creation MUST atomically create or re-reserve its matching `/slotReservations/{slotKey}` in the same Firestore batch (`existsAfter` + `getAfter` verification). An already `reserved` slot cannot be overwritten by another user.
4. **Immutable Ownership & Timestamps**: `ownerId`, `bookingCode`, `slotKey`, `date`, `timeSlot`, `partyZone`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` MUST strictly equal `request.time`.
5. **Terminal State Locking**: Once a booking reaches `status == 'cancelled'`, non-admin owners cannot mutate it further.
6. **Verified Identity & Anti-Spoofing**: All writes require `request.auth != null && request.auth.token.email_verified == true`. Admin access checks `email_verified == true` or `/admins/{uid}` existence.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Expected Result |
|---|---------------|-------------|-----------------|
| 1 | **Identity Spoofing** — Creating a booking with `ownerId: "victim-uid"` while authenticated as `attacker-uid` | `/bookings/MP-20270116-9001` | `PERMISSION_DENIED` |
| 2 | **Shadow Field Injection** — Including undeclared field `isDiscountApproved: true` during booking create | `/bookings/MP-20270116-9002` | `PERMISSION_DENIED` |
| 3 | **Unverified Email Write** — Authenticated user with `email_verified: false` attempts to book | `/bookings/MP-20270116-9003` | `PERMISSION_DENIED` |
| 4 | **Admin Email Spoofing** — Matching admin email with `email_verified: false` tries to list all bookings | `/bookings` | `PERMISSION_DENIED` |
| 5 | **PII Cross-User Read** — Authenticated user B tries to `get` user A's booking document | `/bookings/MP-20270116-1001` | `PERMISSION_DENIED` |
| 6 | **Blanket List Scrape** — Non-admin user queries `/bookings` without `where('ownerId', '==', uid)` | `/bookings` | `PERMISSION_DENIED` |
| 7 | **Orphaned Booking (No Slot Lock)** — Creating `/bookings/{id}` without atomically writing `/slotReservations/{slotKey}` | `/bookings/MP-20270116-9004` | `PERMISSION_DENIED` |
| 8 | **Double-Booking Overwrite** — User B tries to overwrite an active (`status: 'reserved'`) slot reservation | `/slotReservations/2027-01-16_1400_dschungel` | `PERMISSION_DENIED` |
| 9 | **Value Poisoning on Update** — Owner sets `childrenCount: 500` or `notes` > 500 chars on update | `/bookings/MP-20270116-1001` | `PERMISSION_DENIED` |
| 10 | **Immutable Field Tampering** — Owner attempts to change `createdAt` or `totalPrice` while cancelling | `/bookings/MP-20270116-1001` | `PERMISSION_DENIED` |
| 11 | **Terminal State Resurrection** — Non-admin tries to change `status` from `'cancelled'` back to `'confirmed'` | `/bookings/MP-20270116-1002` | `PERMISSION_DENIED` |
| 12 | **Path ID Poisoning / Client Timestamp Forge** — Document ID containing invalid chars or client-forged `createdAt != request.time` | `/bookings/bad..id$$$` | `PERMISSION_DENIED` |

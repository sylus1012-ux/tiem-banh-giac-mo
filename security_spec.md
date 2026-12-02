# Firestore Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path (including `/test/connection`) denies all reads and writes.
2. **Owner Exclusivity**: Only the verified bootstrapped Owner (`sylus1012@gmail.com` with `email_verified == true`) or a user listed in `/admins/{uid}` with `email_verified == true` can create/update/delete `/hall_of_fame_visitors/owner-bakery`, set `role == 'owner'`, or delete any visitor document.
3. **Zero PII in Public Collection**: `/hall_of_fame_visitors/{visitorId}` never accepts email, phone, address, or arbitrary shadow keys (`keys().hasOnly(...)`).
4. **Immutable Fields**: `visitorId`, `role`, `isPublic`, and `firstVisitedAt` cannot be mutated after creation by non-admin clients.
5. **Temporal Integrity**: `firstVisitedAt` on create and `updatedAt` on create/update must equal `request.time`.
6. **Volumetric Bounds & Type Safety**: Every string has strict `.size()` bounds (`name <= 40`, `avatarUrl <= 50000`, `frameId <= 80`, `subtitle <= 60`), `titles` array is strictly bounded (`1..2` strings each `<= 48`), `scores` has exact 8 category maps with bounded non-negative integers, and `visitorId` matches strict regex.
7. **Secure List Queries**: `allow list` explicitly evaluates `resource.data.isPublic == true` without `get()`/`exists()` lookups.
8. **Admin Table Isolation**: `/admins/{uid}` is never publicly readable or listable; only the bootstrapped verified Owner can write it.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Owner Impersonation on Create**: Guest attempts `create` on `/hall_of_fame_visitors/owner-bakery` with `role: "owner"`.
2. **Role Escalation via Guest ID**: Guest attempts `create` on `/hall_of_fame_visitors/guest-abcd1234` with `role: "owner"`.
3. **Shadow Field Injection (Create)**: Guest includes ghost key `isVerified: true` or `email: "leak@example.com"`.
4. **Shadow Field Injection (Update)**: Guest updates `name` plus ghost key `isAdmin: true`.
5. **Unverified Admin Email Spoof**: User with `email: "sylus1012@gmail.com"` and `email_verified: false` attempts to write `/hall_of_fame_visitors/owner-bakery`.
6. **Unauthorized Deletion**: Guest attempts `delete` on `/hall_of_fame_visitors/guest-abcd1234` or `owner-bakery`.
7. **ID Poisoning**: Client attempts `create` with a 200-char junk document ID or path-invalid characters.
8. **Denial-of-Wallet String Overflow**: Guest sends `name` with 500 characters or `avatarUrl` with 200,000 characters.
9. **Unbounded Array Attack**: Guest sends `titles` with 10 elements or non-string element `[123]`.
10. **Immutable Timestamp Tampering**: Guest updates `firstVisitedAt` or submits a forged client timestamp for `updatedAt != request.time`.
11. **Role Mutation on Update**: Guest attempts to update existing `guest-abcd1234` from `role: "guest"` to `role: "owner"`.
12. **Admin Collection Escalation / Snooping**: Non-admin attempts to read, list, or create `/admins/{uid}` to grant themselves admin rights.
13. **Unauthorized Character Write**: Non-admin or unverified email attempts `create`, `update`, or `delete` on `/shared_characters/{characterId}`.
14. **Private Character Leak**: Guest attempts `get` or `list` on `/shared_characters/{characterId}` where `isPublic == false`.
15. **Character Shadow Field / Timestamp Tampering**: Admin or non-admin submits unknown ghost key or forged `createdAt`/`updatedAt` != `request.time` on `/shared_characters/{characterId}`.
16. **Unauthorized Movie/Music Write**: Non-admin or unverified email attempts `create`, `update`, or `delete` on `/shared_movies/{movieId}` or `/shared_music/{trackId}`.
17. **Owner Cloud Sync Snooping**: Non-owner authenticated user attempts `get`, `list`, `create`, `update`, or `delete` on `/owner_cloud_sync/{syncDocId}`.
18. **Owner Sync `ownerOnly` Bypass**: Client attempts to create `/owner_cloud_sync/{syncDocId}` with `ownerOnly: false` or shadow keys.



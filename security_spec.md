# Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every unmatched path (including `/test/connection`) denies all reads and writes.
2. **Owner Exclusivity**: Only the verified bootstrapped Owner (`sylus1012@gmail.com` with `email_verified == true`) or a user listed in `/admins/{uid}` with `email_verified == true` can manage shared catalog items or private owner cloud sync documents.
3. **Admin Table Isolation**: `/admins/{uid}` is never publicly readable or listable; only the bootstrapped verified Owner can write it.
4. **Temporal & Structural Integrity**: Documents validate exact keys (`keys().hasAll` + `keys().hasOnly`), ID matching, field bounds, and `request.time` timestamps.

## 2. Adversarial Security Checks (All MUST Return PERMISSION_DENIED)
1. **Admin Collection Escalation / Snooping**: Non-admin attempts to read, list, or create `/admins/{uid}` to grant themselves admin rights.
2. **Unauthorized Character Write**: Non-admin or unverified email attempts `create`, `update`, or `delete` on `/shared_characters/{characterId}`.
3. **Private Character Leak**: Guest attempts `get` or `list` on `/shared_characters/{characterId}` where `isPublic == false`.
4. **Character Shadow Field / Timestamp Tampering**: Client submits unknown ghost key or forged `createdAt`/`updatedAt` != `request.time` on `/shared_characters/{characterId}`.
5. **Unauthorized Movie/Music Write**: Non-admin or unverified email attempts `create`, `update`, or `delete` on `/shared_movies/{movieId}` or `/shared_music/{trackId}`.
6. **Owner Cloud Sync Snooping**: Non-owner authenticated user attempts `get`, `list`, `create`, `update`, or `delete` on `/owner_cloud_sync/{syncDocId}`.
7. **Owner Sync `ownerOnly` Bypass**: Client attempts to create `/owner_cloud_sync/{syncDocId}` with `ownerOnly: false` or shadow keys.

# Security Specification — Card Studio BD

## 1. Data Invariants
1. Every document under `/users/{userId}` is strictly private to the authenticated owner (`request.auth.uid == userId`).
2. PII (`email`) resides only inside `/users/{userId}` and is never exposed to other users or collection list queries.
3. Favorites (`/users/{userId}/favorites/{templateId}`) and designs (`/users/{userId}/designs/{designId}`) require `request.auth.uid == userId` AND the incoming `userId` / `ownerId` field must match `request.auth.uid`.
4. All document IDs match `^[a-zA-Z0-9_\-]+$` and are bounded to 128 chars.
5. `createdAt` is immutable on update and validated against `request.time`; `updatedAt` must equal `request.time` on write.
6. No arbitrary shadow fields are permitted (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update).

## 2. Dirty Dozen Attack Payloads (All MUST return PERMISSION_DENIED)
1. Unauthenticated read of `/users/alice`.
2. Authenticated user `bob` reading `/users/alice` (PII leak attempt).
3. Authenticated user listing `/users` collection.
4. User `bob` creating `/users/alice` with `uid: "alice"`.
5. User `alice` creating `/users/alice` with extra shadow field `{ isAdmin: true }`.
6. User `alice` updating `/users/alice` changing immutable `createdAt`.
7. User `alice` creating `/users/alice` with client-forged `createdAt` timestamp instead of `request.time`.
8. User `alice` injecting a 200-char displayName exceeding `maxLength: 120`.
9. User `bob` creating `/users/alice/favorites/eid-mubarak-arch`.
10. User `alice` creating `/users/alice/designs/bad$id` with invalid characters in document ID.
11. User `alice` updating `/users/alice/designs/d1` with `ownerId: "bob"` (ownership spoof).
12. User `alice` writing a design with `width: 99999` or negative `elementCount`.

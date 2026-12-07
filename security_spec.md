# VELOR Firestore Security Specification

## 1. Data Invariants
1. All unmapped paths are denied by default (`match /{document=**}`).
2. `/users/{userId}` holds private PII (`email`, `phone`, `city`) and preferences. Only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may `get`, `create`, `update`, or `delete` their own profile. Listing `/users` is forbidden.
3. `/users/{userId}/orders/{orderId}` stores immutable customer orders owned by `userId`. Single-document access verifies parent `/users/{userId}` existence and ownership (`Master Gate`). List queries enforce `request.auth.uid == userId && resource.data.ownerId == request.auth.uid`.
4. Orders cannot be modified or deleted by clients after creation (`status` locked at `'preparing'`).
5. All `createdAt` and `updatedAt` timestamps MUST equal `request.time`. `createdAt` and `ownerId` are immutable on updates.
6. Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, and `wishlistIds` is bounded (`<= 24`) and constrained to valid catalog IDs.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Be Denied)
1. **Unauthenticated read**: `GET /users/alice` with `auth = null`.
2. **Cross-user PII read**: `GET /users/alice` as authenticated user `bob`.
3. **Directory scrape**: `LIST /users` as authenticated user `bob`.
4. **Unverified email write**: `CREATE /users/alice` with `email_verified = false`.
5. **Identity spoofing on create**: `CREATE /users/alice` with `ownerId: "bob"`.
6. **Shadow / ghost field injection**: `CREATE /users/alice` with extra `isAdmin: true`.
7. **ID poisoning**: `CREATE /users/bad$id..with..1500chars`.
8. **Fake client timestamp**: `CREATE /users/alice` with backdated `createdAt`.
9. **Immutable field tampering**: `UPDATE /users/alice` changing `ownerId` or `createdAt`.
10. **Wishlist poisoning**: `UPDATE /users/alice` with `wishlistIds: ["evil-id"]` or `> 24` items.
11. **Order tampering**: `UPDATE /users/alice/orders/ord1` changing `totalEgp: 0` or `status: "delivered"`.
12. **Orphan / cross-user order create**: `CREATE /users/alice/orders/ord2` as `bob` or when `/users/alice` does not exist.

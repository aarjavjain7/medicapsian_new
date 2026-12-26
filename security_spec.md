# Security Specification for MEDIBUDDY Firestore Rules

## 1. Data Invariants
1. Public catalog access without PII: Anyone visiting MEDIBUDDY can read (`get`, `list`) `/contributions/{contributionId}` and `/contributions/{contributionId}/chunks/{chunkId}`. Documents never store `email`, `phone`, or `address`.
2. Verified-user write boundary: Creating a `Contribution` or `FileChunk` requires `request.auth != null && request.auth.token.email_verified == true`.
3. Identity integrity: `incoming().uploaderUid == request.auth.uid` is strictly enforced on create for both `Contribution` and `FileChunk`.
4. Atomic parent-child integrity: Creating a `FileChunk` verifies via `getAfter()` that the parent `Contribution` document exists in the same transaction/batch with matching `uploaderUid`, `storageMode == 'firestore-chunks'`, and `index < chunkCount`.
5. Temporal integrity: `createdAt` must equal `request.time` on creation.
6. Immutable records with owner/admin delete: Updates are denied (`allow update: if false`), and deletion is restricted strictly to the original `uploaderUid` or verified admin (`aarjavj745@gmail.com` or `/admins/{uid}`).
7. URL & payload safety: `externalUrl` only allows `http://` or `https://` URLs (blocking `javascript:` and `data:` links) when `storageMode == 'external-link'`, and must be `""` when `storageMode == 'firestore-chunks'`. Every string and number enforces strict size/range limits.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `create` on `/contributions/abc123` -> Denied (`isSignedIn()` false).
2. Unverified email (`email_verified: false`) `create` on `/contributions/abc123` -> Denied (`isVerifiedEmail()` false).
3. Identity spoofing (`uploaderUid: "other-uid"`) -> Denied (`uploaderUid == request.auth.uid` false).
4. Shadow field injection (`isFeatured: true` or `verified: true`) -> Denied (`keys().hasOnly(...)` false).
5. Client-forged timestamp (`createdAt: "2020-01-01T00:00:00Z"`) -> Denied (`createdAt == request.time` false).
6. Oversized file / DoW chunk attack (`fileSizeBytes: 50000000` or `chunkCount: 99`) -> Denied (`fileSizeBytes <= 5242880` and `chunkCount <= 12`).
7. XSS / JavaScript URL injection (`storageMode: "external-link"`, `externalUrl: "javascript:alert(1)"`) -> Denied (`matches('^https?://.+')` false).
8. Path variable / ID poisoning (`contributionId` > 128 chars or containing `$` / `.`) -> Denied (`isValidId()` false).
9. Orphaned chunk write (writing `/contributions/fake/chunks/0` without a parent `Contribution`) -> Denied (`getAfter(...)` check fails).
10. Cross-user chunk hijack (writing a chunk under another user's `Contribution`) -> Denied (`parent.uploaderUid == request.auth.uid` false).
11. Unauthorized deletion by non-owner student (`uploaderUid != request.auth.uid` and not verified admin) -> Denied.
12. Spoofed admin deletion (`email: "aarjavj745@gmail.com"`, `email_verified: false`) -> Denied (`email_verified == true` check fails).

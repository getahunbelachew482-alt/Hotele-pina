# Hotel Pinna — Security Specification & Payload-First TDD

## Architecture & Isolation Model
- **Shared Live Menu Catalog (Firestore)**:
  - `/hotelSettings/{settingId}` — Non-PII hotel branding, public guest Wi-Fi, VAT/service charge rates, currency code, FX override, and theme accent color. Publicly readable (`get` only on `main` or valid IDs) so guests scanning the QR code see the menu immediately without signing in. Admin-only writes.
  - `/categories/{categoryId}` — Publicly readable course categories (`get`/`list`), admin-only writes.
  - `/menuItems/{itemId}` — Publicly readable dishes (`get`/`list`), admin-only writes. Every `create` checks that the referenced `categoryId` exists in `/categories/$(categoryId)`.
- **Private RBAC Registry (Firestore)**:
  - `/admins/{adminId}` — Contains verified Google account emails (PII). Strictly restricted: never publicly readable, never blanket `isSignedIn()` readable. Only `isSuperAdmin()` or `isAdmin()` (or the matching verified owner checking their own doc `get`) may read. Only `isSuperAdmin()` may create/update/delete admin records.
  - Bootstrapped Super Admin email: `getahunbelachew482@gmail.com` — **ALWAYS** gated by `request.auth.token.email_verified == true`.
- **Per-Scan Guest Session Isolation (Zero `localStorage` / Zero Cross-Guest Leakage)**:
  - Each QR scan / page load initializes a fresh in-memory `crypto.randomUUID()` `guestSessionId`.
  - Guest food selections (`orderList`), table number/notes (`orderMeta`), favorites, language, theme, and currency live exclusively in per-tab React memory. Zero guest data is written to `localStorage`, `sessionStorage`, or any shared Firestore collection. Even if 100 guests scan simultaneously (or share the same physical phone across refreshes), one guest can never see another guest's selections.

## Phase 0 — Data Invariants
1. No unauthenticated or non-admin user can create, update, or delete any document in `hotelSettings`, `categories`, `menuItems`, or `admins`.
2. An email string matching the bootstrapped admin without `email_verified == true` MUST be denied.
3. No `menuItem` can be created with an orphaned `categoryId` that does not exist in `/categories/{categoryId}`.
4. Document IDs on all single-document operations (`get`, `create`, `update`, `delete`) must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars.
5. Every `string` field has an explicit `.size()` cap synced verbatim with `firebase-blueprint.json`.
6. Every `tags` array is capped at `<= 4` items and checked against the static allowlist `['vegan', 'spicy', 'chefs_special', 'beverage']`.
7. Shadow/ghost fields (e.g., `isVerified: true`, `extraField: 1`) are blocked by `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.
8. `updatedBy` / `grantedBy` must always equal `request.auth.uid`.
9. `updatedAt` / `createdAt` must strictly equal `request.time` (server timestamp).
10. Immutable fields (`id`, `uid`, `createdAt`, `grantedBy`) cannot be mutated on update.
11. `admins` PII documents cannot be listed or fetched by guests or non-admin signed-in users.
12. `hotelSettings` only allows `settingId == 'main'` on write, preventing collection spamming.

## The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Menu Tampering**: Guest (no auth) attempts `setDoc('/menuItems/mixed-salad', { price: 1 })` → `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Price Edit**: Regular verified Google user attempts `updateDoc('/menuItems/mixed-salad', { price: 0 })` → `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Attacker token has `email: 'getahunbelachew482@gmail.com'`, `email_verified: false` → `PERMISSION_DENIED`.
4. **Shadow Field Injection on Create**: Admin creates `/categories/desserts` with extra ghost key `isSuper: true` → `PERMISSION_DENIED`.
5. **Shadow Field Injection on Update**: Admin updates `/menuItems/mixed-salad` with extra ghost key `discount: 99` → `PERMISSION_DENIED`.
6. **Orphaned MenuItem Create**: Admin creates `/menuItems/ghost-dish` with `categoryId: 'nonexistent-cat'` → `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Admin tries to create `/menuItems/bad$id!...` (or 150-char ID) → `PERMISSION_DENIED`.
8. **Value Poisoning (Negative/Huge Price & Type Flip)**: Admin updates `/menuItems/mixed-salad` with `price: -500` or `price: 'free'` → `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Admin creates `/categories/drinks` with `updatedAt: new Date('2099-01-01')` instead of `serverTimestamp()` → `PERMISSION_DENIED`.
10. **Array Bomb / Invalid Dietary Tag**: Admin updates `/menuItems/mixed-salad` with `tags: ['vegan','spicy','chefs_special','beverage','extra']` or `['injected']` → `PERMISSION_DENIED`.
11. **PII Leak / Admin List Scraping**: Guest or non-admin signed-in user attempts `getDocs('/admins')` or `getDoc('/admins/other-uid')` → `PERMISSION_DENIED`.
12. **Self-Privilege Escalation & Immutable Field Tampering**: Signed-in non-admin attempts `setDoc('/admins/{ownUid}', { active: true, role: 'Super Admin' })`, or admin attempts changing `id` on an existing category/dish → `PERMISSION_DENIED`.

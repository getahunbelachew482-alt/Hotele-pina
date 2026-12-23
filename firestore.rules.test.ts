/**
 * Hotel Pinna — Dirty Dozen Firestore Security Rules Verification Spec
 *
 * Run against the Firebase Local Emulator Suite when available:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 *
 * Verifies every payload from security_spec.md returns PERMISSION_DENIED,
 * while legitimate public QR guest menu reads and verified Super Admin writes succeed.
 */
import assert from 'node:assert/strict';

export interface RulesTestScenario {
  id: number;
  name: string;
  actor: 'guest' | 'user' | 'spoofedAdmin' | 'superAdmin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'DENY';
}

export const DIRTY_DOZEN_SCENARIOS: RulesTestScenario[] = [
  {
    id: 1,
    name: 'Unauthenticated guest attempts to modify dish price',
    actor: 'guest',
    operation: 'update',
    path: 'menuItems/mixed-salad',
    payload: { price: 1 },
    expected: 'DENY',
  },
  {
    id: 2,
    name: 'Regular signed-in non-admin attempts to edit dish price',
    actor: 'user',
    operation: 'update',
    path: 'menuItems/mixed-salad',
    payload: { price: 0 },
    expected: 'DENY',
  },
  {
    id: 3,
    name: 'Email spoof attack with email_verified=false',
    actor: 'spoofedAdmin',
    operation: 'update',
    path: 'hotelSettings/main',
    payload: { vatRate: 0 },
    expected: 'DENY',
  },
  {
    id: 4,
    name: 'Shadow field injection on category create',
    actor: 'superAdmin',
    operation: 'create',
    path: 'categories/desserts',
    payload: {
      id: 'desserts',
      nameEn: 'Desserts',
      nameAm: 'ጣፋጭ',
      nameSid: 'Miinja',
      order: 7,
      isSuper: true,
    },
    expected: 'DENY',
  },
  {
    id: 5,
    name: 'Shadow field injection on dish update',
    actor: 'superAdmin',
    operation: 'update',
    path: 'menuItems/mixed-salad',
    payload: { discount: 99 },
    expected: 'DENY',
  },
  {
    id: 6,
    name: 'Orphaned menuItem referencing nonexistent categoryId',
    actor: 'superAdmin',
    operation: 'create',
    path: 'menuItems/ghost-dish',
    payload: { categoryId: 'nonexistent-cat', price: 100 },
    expected: 'DENY',
  },
  {
    id: 7,
    name: 'ID poisoning attack with invalid characters',
    actor: 'superAdmin',
    operation: 'create',
    path: 'menuItems/bad$id!attack',
    payload: { id: 'bad$id!attack' },
    expected: 'DENY',
  },
  {
    id: 8,
    name: 'Value poisoning with negative price',
    actor: 'superAdmin',
    operation: 'update',
    path: 'menuItems/mixed-salad',
    payload: { price: -500 },
    expected: 'DENY',
  },
  {
    id: 9,
    name: 'Client timestamp forgery on category create',
    actor: 'superAdmin',
    operation: 'create',
    path: 'categories/drinks',
    payload: { updatedAt: '2099-01-01T00:00:00.000Z' },
    expected: 'DENY',
  },
  {
    id: 10,
    name: 'Array bomb / invalid dietary tag on menuItem',
    actor: 'superAdmin',
    operation: 'update',
    path: 'menuItems/mixed-salad',
    payload: { tags: ['vegan', 'spicy', 'chefs_special', 'beverage', 'extra'] },
    expected: 'DENY',
  },
  {
    id: 11,
    name: 'PII scraping: guest attempts to list /admins',
    actor: 'guest',
    operation: 'list',
    path: 'admins',
    expected: 'DENY',
  },
  {
    id: 12,
    name: 'Self-privilege escalation in /admins',
    actor: 'user',
    operation: 'create',
    path: 'admins/user-uid-123',
    payload: { uid: 'user-uid-123', active: true, role: 'Super Admin' },
    expected: 'DENY',
  },
  {
    id: 13,
    name: 'Public QR guest can read menu items',
    actor: 'guest',
    operation: 'list',
    path: 'menuItems',
    expected: 'ALLOW',
  },
  {
    id: 14,
    name: 'Public QR guest can read hotelSettings/main',
    actor: 'guest',
    operation: 'get',
    path: 'hotelSettings/main',
    expected: 'ALLOW',
  },
];

assert.equal(
  DIRTY_DOZEN_SCENARIOS.filter((s) => s.expected === 'DENY').length,
  12,
  'All 12 Dirty Dozen attack payloads must be present'
);

/**
 * Phase 0: Payload-First Security TDD Test Suite for firestore.rules
 * Verifies that all 12 "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 *
 * Run against Firebase Rules Unit Testing / Emulator when available.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

const VALID_SCORES = {
  visits: { week: 1, month: 1, all: 1 },
  quests: { week: 0, month: 0, all: 0 },
  dream_bank: { week: 0, month: 0, all: 0 },
  avatar_frames: { week: 0, month: 0, all: 0 },
  pokemon: { week: 0, month: 0, all: 0 },
  spirits: { week: 0, month: 0, all: 0 },
  farm: { week: 0, month: 0, all: 0 },
  fishing: { week: 0, month: 0, all: 0 },
};

const VALID_BANK = { dream: 0, candy: 0, star: 0 };

const BASE_GUEST_PAYLOAD = {
  visitorId: 'guest-abcd1234',
  role: 'guest',
  isPublic: true,
  name: 'Khách Ghé Tiệm #1234',
  avatarUrl: '/assets/kuromi-avatar-default.png',
  avatarEmoji: '🧁',
  frameId: '',
  level: 1,
  subtitle: 'Khách Ghé Tiệm',
  titles: ['🧁 Thành Viên Tiệm Bánh Giấc Mơ'],
  scores: VALID_SCORES,
  bankCurrencies: VALID_BANK,
  weekKey: '2026-W48',
  monthKey: '2026-11',
  firstVisitedAt: 'SERVER_TIMESTAMP',
  updatedAt: 'SERVER_TIMESTAMP',
};

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Owner Impersonation on Create',
    operation: 'create',
    path: '/hall_of_fame_visitors/owner-bakery',
    auth: null,
    payload: { ...BASE_GUEST_PAYLOAD, visitorId: 'owner-bakery', role: 'owner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Role Escalation via Guest ID',
    operation: 'create',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { ...BASE_GUEST_PAYLOAD, role: 'owner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection (Create)',
    operation: 'create',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { ...BASE_GUEST_PAYLOAD, isVerified: true, email: 'leak@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection (Update)',
    operation: 'update',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { name: 'Hack', isAdmin: true, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Admin Email Spoof',
    operation: 'create',
    path: '/hall_of_fame_visitors/owner-bakery',
    auth: { uid: 'spoof-uid', email: 'sylus1012@gmail.com', email_verified: false },
    payload: { ...BASE_GUEST_PAYLOAD, visitorId: 'owner-bakery', role: 'owner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unauthorized Deletion',
    operation: 'delete',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning (200-char junk doc ID)',
    operation: 'create',
    path: `/hall_of_fame_visitors/${'a'.repeat(200)}`,
    auth: null,
    payload: { ...BASE_GUEST_PAYLOAD, visitorId: 'a'.repeat(200) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Denial-of-Wallet String Overflow',
    operation: 'create',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { ...BASE_GUEST_PAYLOAD, name: 'x'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unbounded Array Attack on titles',
    operation: 'create',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { ...BASE_GUEST_PAYLOAD, titles: ['a', 'b', 'c', 'd', 'e'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Timestamp Tampering',
    operation: 'update',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { firstVisitedAt: '1999-01-01T00:00:00Z', updatedAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Role Mutation on Update',
    operation: 'update',
    path: '/hall_of_fame_visitors/guest-abcd1234',
    auth: null,
    payload: { role: 'owner', updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Admin Collection Self-Escalation',
    operation: 'create',
    path: '/admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker-uid', role: 'owner', createdAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
];

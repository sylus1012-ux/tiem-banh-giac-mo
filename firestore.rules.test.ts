/**
 * Payload-First Security TDD Test Suite for firestore.rules
 * Verifies that adversarial payloads across active collections are rejected with PERMISSION_DENIED.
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

export const ADVERSARIAL_SECURITY_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Admin Collection Self-Escalation',
    operation: 'create',
    path: '/admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker-uid', role: 'owner', createdAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unauthorized Shared Character Write',
    operation: 'create',
    path: '/shared_characters/char-spoof',
    auth: { uid: 'guest-uid', email: 'guest@example.com', email_verified: true },
    payload: {
      id: 'char-spoof',
      isPublic: true,
      deleted: false,
      name: 'Spoof',
      clientUpdatedAt: 1000,
      characterData: {},
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Private Character Read Leak',
    operation: 'get',
    path: '/shared_characters/private-draft',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Owner Cloud Sync Snooping',
    operation: 'get',
    path: '/owner_cloud_sync/owner_main',
    auth: { uid: 'guest-uid', email: 'guest@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];

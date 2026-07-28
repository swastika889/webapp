import { NextRequest } from 'next/server';
import { signToken, verifyToken, getTokenFromRequest, requireAuth, requireAdmin } from '@/lib/auth';
import { setupTestDb, clearTestDb, teardownTestDb } from '../../utils/testDb';
import { createTestUser } from '../../utils/testHelpers';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('lib/auth token helpers', () => {
  it('signToken produces a token that verifyToken can decode back to the same userId', () => {
    const token = signToken({ userId: 'abc123' });
    const payload = verifyToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe('abc123');
  });

  it('verifyToken returns null for a garbage token', () => {
    expect(verifyToken('not-a-real-token')).toBeNull();
  });

  it('getTokenFromRequest extracts the token from a Bearer authorization header', () => {
    const req = new NextRequest('http://localhost:4000/api/v1/auth/whoami', {
      headers: { Authorization: 'Bearer my-token-value' },
    });
    expect(getTokenFromRequest(req)).toBe('my-token-value');
  });

  it('getTokenFromRequest returns null when there is no authorization header', () => {
    const req = new NextRequest('http://localhost:4000/api/v1/auth/whoami');
    expect(getTokenFromRequest(req)).toBeNull();
  });

  it('getTokenFromRequest returns null for a non-Bearer authorization header', () => {
    const req = new NextRequest('http://localhost:4000/api/v1/auth/whoami', {
      headers: { Authorization: 'Basic abc123' },
    });
    expect(getTokenFromRequest(req)).toBeNull();
  });
});

describe('lib/auth requireAuth / requireAdmin', () => {
  it('requireAuth returns the user document for a valid token', async () => {
    const { token, user } = await createTestUser();
    const req = new NextRequest('http://localhost:4000/x', { headers: { Authorization: `Bearer ${token}` } });
    const resolved = await requireAuth(req);
    expect(resolved?._id.toString()).toBe(user._id.toString());
  });

  it('requireAuth returns null when the token has no matching user', async () => {
    const token = signToken({ userId: '64b6f0f0f0f0f0f0f0f0f0f0' });
    const req = new NextRequest('http://localhost:4000/x', { headers: { Authorization: `Bearer ${token}` } });
    expect(await requireAuth(req)).toBeNull();
  });

  it('requireAdmin returns null for a non-admin user', async () => {
    const { token } = await createTestUser({ isAdmin: false });
    const req = new NextRequest('http://localhost:4000/x', { headers: { Authorization: `Bearer ${token}` } });
    expect(await requireAdmin(req)).toBeNull();
  });

  it('requireAdmin returns the user document for an admin user', async () => {
    const { token, user } = await createTestUser({ isAdmin: true });
    const req = new NextRequest('http://localhost:4000/x', { headers: { Authorization: `Bearer ${token}` } });
    const resolved = await requireAdmin(req);
    expect(resolved?._id.toString()).toBe(user._id.toString());
  });
});

jest.mock('@/lib/mailer', () => require('../__mocks__/mailer'));

import crypto from 'crypto';
import { POST as forgotPassword } from '@/app/api/v1/auth/forgot-password/route';
import { POST as resetPassword } from '@/app/api/v1/auth/reset-password/route';
import { POST as login } from '@/app/api/v1/auth/login/route';
import User from '@/models/User';
import { sendPasswordResetEmail } from '@/lib/mailer';
import { setupTestDb, clearTestDb, teardownTestDb } from '../utils/testDb';
import { jsonRequest, createTestUser } from '../utils/testHelpers';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
  jest.clearAllMocks();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('POST /api/v1/auth/forgot-password', () => {
  it('sets a hashed reset token on the user and emails a reset link when the email exists', async () => {
    const { user } = await createTestUser({ email: 'forgot@example.com' });
    const res = await forgotPassword(jsonRequest('/api/v1/auth/forgot-password', 'POST', { email: 'forgot@example.com' }));
    expect(res.status).toBe(200);
    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);

    const updated = await User.findById(user._id);
    expect(updated?.resetPasswordToken).toBeTruthy();
    expect(updated?.resetPasswordExpires).toBeTruthy();
  });

  it('returns the same generic message for an email that does not exist (no user enumeration)', async () => {
    const res = await forgotPassword(jsonRequest('/api/v1/auth/forgot-password', 'POST', { email: 'ghost@example.com' }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.message).toMatch(/if that email is registered/i);
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it('rejects a request with no email with 400', async () => {
    const res = await forgotPassword(jsonRequest('/api/v1/auth/forgot-password', 'POST', {}));
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/auth/reset-password', () => {
  async function requestResetAndGetRawToken(email: string): Promise<string> {
    (sendPasswordResetEmail as jest.Mock).mockImplementationOnce((_to: string, resetUrl: string) => {
      (requestResetAndGetRawToken as any)._lastUrl = resetUrl;
      return Promise.resolve();
    });
    await forgotPassword(jsonRequest('/api/v1/auth/forgot-password', 'POST', { email }));
    const url = (requestResetAndGetRawToken as any)._lastUrl as string;
    return new URL(url).searchParams.get('token') as string;
  }

  it('resets the password with a valid token and allows login with the new password', async () => {
    await createTestUser({ email: 'reset@example.com', password: 'OldPassword1' });
    const rawToken = await requestResetAndGetRawToken('reset@example.com');

    const res = await resetPassword(jsonRequest('/api/v1/auth/reset-password', 'POST', { token: rawToken, password: 'NewPassword1' }));
    expect(res.status).toBe(200);

    const loginRes = await login(jsonRequest('/api/v1/auth/login', 'POST', { email: 'reset@example.com', password: 'NewPassword1' }));
    expect(loginRes.status).toBe(200);
  });

  it('clears the reset token after a successful reset so it cannot be reused', async () => {
    await createTestUser({ email: 'reuse@example.com' });
    const rawToken = await requestResetAndGetRawToken('reuse@example.com');
    await resetPassword(jsonRequest('/api/v1/auth/reset-password', 'POST', { token: rawToken, password: 'NewPassword1' }));

    const secondAttempt = await resetPassword(jsonRequest('/api/v1/auth/reset-password', 'POST', { token: rawToken, password: 'AnotherPass1' }));
    expect(secondAttempt.status).toBe(400);
  });

  it('rejects an unknown token with 400', async () => {
    const fakeToken = crypto.randomBytes(32).toString('hex');
    const res = await resetPassword(jsonRequest('/api/v1/auth/reset-password', 'POST', { token: fakeToken, password: 'NewPassword1' }));
    expect(res.status).toBe(400);
  });

  it('rejects an expired token with 400', async () => {
    const { user } = await createTestUser({ email: 'expired@example.com' });
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() - 1000);
    await user.save();

    const res = await resetPassword(jsonRequest('/api/v1/auth/reset-password', 'POST', { token: rawToken, password: 'NewPassword1' }));
    expect(res.status).toBe(400);
  });

  it('rejects a new password shorter than 8 characters', async () => {
    await createTestUser({ email: 'shortpw@example.com' });
    const rawToken = await requestResetAndGetRawToken('shortpw@example.com');
    const res = await resetPassword(jsonRequest('/api/v1/auth/reset-password', 'POST', { token: rawToken, password: 'short' }));
    expect(res.status).toBe(400);
  });
});

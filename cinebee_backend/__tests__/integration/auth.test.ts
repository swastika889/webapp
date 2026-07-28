import { POST as register } from '@/app/api/v1/auth/register/route';
import { POST as login } from '@/app/api/v1/auth/login/route';
import { GET as whoami } from '@/app/api/v1/auth/whoami/route';
import { PUT as updateProfile } from '@/app/api/v1/auth/update/route';
import { setupTestDb, clearTestDb, teardownTestDb } from '../utils/testDb';
import { jsonRequest, getRequest, authHeaders, createTestUser, formRequest } from '../utils/testHelpers';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('POST /api/v1/auth/register', () => {
  it('creates a new user and returns its public fields without a password', async () => {
    const res = await register(
      jsonRequest('/api/v1/auth/register', 'POST', {
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123!',
      })
    );
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.email).toBe('jane@example.com');
    expect(data.fullName).toBe('Jane Doe');
    expect(data.password).toBeUndefined();
  });

  it('rejects registration when required fields are missing', async () => {
    const res = await register(jsonRequest('/api/v1/auth/register', 'POST', { email: 'x@example.com' }));
    expect(res.status).toBe(400);
  });

  it('rejects a password shorter than 8 characters', async () => {
    const res = await register(
      jsonRequest('/api/v1/auth/register', 'POST', { fullName: 'A', email: 'short@example.com', password: 'abc123' })
    );
    expect(res.status).toBe(400);
  });

  it('rejects a duplicate email with 409', async () => {
    await createTestUser({ email: 'dupe@example.com' });
    const res = await register(
      jsonRequest('/api/v1/auth/register', 'POST', { fullName: 'Dupe', email: 'dupe@example.com', password: 'Password123!' })
    );
    expect(res.status).toBe(409);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('returns a token for correct credentials', async () => {
    await createTestUser({ email: 'login@example.com', password: 'Password123!' });
    const res = await login(jsonRequest('/api/v1/auth/login', 'POST', { email: 'login@example.com', password: 'Password123!' }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(typeof data.token).toBe('string');
  });

  it('rejects a wrong password with 401', async () => {
    await createTestUser({ email: 'login2@example.com', password: 'Password123!' });
    const res = await login(jsonRequest('/api/v1/auth/login', 'POST', { email: 'login2@example.com', password: 'WrongPass1' }));
    expect(res.status).toBe(401);
  });

  it('rejects a nonexistent email with 401', async () => {
    const res = await login(jsonRequest('/api/v1/auth/login', 'POST', { email: 'nobody@example.com', password: 'Password123!' }));
    expect(res.status).toBe(401);
  });

  it('rejects a request missing email or password with 400', async () => {
    const res = await login(jsonRequest('/api/v1/auth/login', 'POST', { email: 'onlyemail@example.com' }));
    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/auth/whoami', () => {
  it('returns the current user for a valid token', async () => {
    const { token, user } = await createTestUser({ fullName: 'Whoami User' });
    const res = await whoami(getRequest('/api/v1/auth/whoami', authHeaders(token)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.id).toBe(user._id.toString());
    expect(data.fullName).toBe('Whoami User');
  });

  it('rejects a request with no token with 401', async () => {
    const res = await whoami(getRequest('/api/v1/auth/whoami'));
    expect(res.status).toBe(401);
  });

  it('rejects a request with an invalid token with 401', async () => {
    const res = await whoami(getRequest('/api/v1/auth/whoami', authHeaders('garbage-token')));
    expect(res.status).toBe(401);
  });
});

describe('PUT /api/v1/auth/update', () => {
  it('updates fullName and email for the authenticated user', async () => {
    const { token } = await createTestUser();
    const form = new FormData();
    form.append('fullName', 'Updated Name');
    form.append('email', 'updated@example.com');
    const res = await updateProfile(formRequest('/api/v1/auth/update', 'PUT', form, authHeaders(token)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.fullName).toBe('Updated Name');
    expect(data.email).toBe('updated@example.com');
  });

  it('rejects an update with no token with 401', async () => {
    const form = new FormData();
    form.append('fullName', 'Nope');
    const res = await updateProfile(formRequest('/api/v1/auth/update', 'PUT', form));
    expect(res.status).toBe(401);
  });

  it('rejects a new password shorter than 8 characters', async () => {
    const { token } = await createTestUser();
    const form = new FormData();
    form.append('password', 'short');
    const res = await updateProfile(formRequest('/api/v1/auth/update', 'PUT', form, authHeaders(token)));
    expect(res.status).toBe(400);
  });
});

import { POST as createAdminMovie } from '@/app/api/v1/admin/movies/route';
import { PUT as updateAdminMovie, DELETE as deleteAdminMovie } from '@/app/api/v1/admin/movies/[id]/route';
import { GET as listAdminUsers, POST as createAdminUser } from '@/app/api/v1/admin/users/route';
import { PUT as updateAdminUser, DELETE as deleteAdminUser } from '@/app/api/v1/admin/users/[id]/route';
import { GET as listAdminBookings } from '@/app/api/v1/admin/bookings/route';
import { PUT as updateAdminBooking, DELETE as deleteAdminBooking } from '@/app/api/v1/admin/bookings/[id]/route';
import { POST as createBooking } from '@/app/api/v1/bookings/route';
import Movie from '@/models/Movie';
import { setupTestDb, clearTestDb, teardownTestDb } from '../utils/testDb';
import { jsonRequest, getRequest, authHeaders, createTestUser, createTestMovie } from '../utils/testHelpers';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('Admin route access control', () => {
  it('blocks a non-admin user from creating a movie with 403', async () => {
    const { token } = await createTestUser({ isAdmin: false });
    const res = await createAdminMovie(
      jsonRequest('/api/v1/admin/movies', 'POST', { title: 'Nope' }, authHeaders(token))
    );
    expect(res.status).toBe(403);
  });

  it('blocks a non-admin user from listing admin users with 403', async () => {
    const { token } = await createTestUser({ isAdmin: false });
    const res = await listAdminUsers(getRequest('/api/v1/admin/users', authHeaders(token)));
    expect(res.status).toBe(403);
  });

  it('blocks a non-admin user from listing admin bookings with 403', async () => {
    const { token } = await createTestUser({ isAdmin: false });
    const res = await listAdminBookings(getRequest('/api/v1/admin/bookings', authHeaders(token)));
    expect(res.status).toBe(403);
  });
});

describe('Admin movies CRUD', () => {
  it('creates a movie with the given fields', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const res = await createAdminMovie(
      jsonRequest('/api/v1/admin/movies', 'POST', {
        title: 'New Admin Movie',
        description: 'Created via admin API',
        releaseYear: 2026,
        durationMinutes: 100,
      }, authHeaders(token))
    );
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.title).toBe('New Admin Movie');
    expect(data.status).toBe('now_showing');
  });

  it('rejects movie creation missing required fields with 400', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const res = await createAdminMovie(jsonRequest('/api/v1/admin/movies', 'POST', { title: 'Incomplete' }, authHeaders(token)));
    expect(res.status).toBe(400);
  });

  it('updates an existing movie', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const movie = await createTestMovie({ title: 'Before Update' });
    const res = await updateAdminMovie(
      jsonRequest(`/api/v1/admin/movies/${movie._id}`, 'PUT', { title: 'After Update' }, authHeaders(token)),
      { params: { id: movie._id.toString() } }
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.title).toBe('After Update');
  });

  it('returns 404 when updating a movie that does not exist', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const res = await updateAdminMovie(
      jsonRequest('/api/v1/admin/movies/64b6f0f0f0f0f0f0f0f0f0f0', 'PUT', { title: 'X' }, authHeaders(token)),
      { params: { id: '64b6f0f0f0f0f0f0f0f0f0f0' } }
    );
    expect(res.status).toBe(404);
  });

  it('deletes a movie', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const movie = await createTestMovie();
    const res = await deleteAdminMovie(getRequest(`/api/v1/admin/movies/${movie._id}`, authHeaders(token)), {
      params: { id: movie._id.toString() },
    });
    expect(res.status).toBe(200);
    expect(await Movie.findById(movie._id)).toBeNull();
  });
});

describe('Admin users CRUD', () => {
  it('lists all users without exposing password hashes', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    await createTestUser({ email: 'listed@example.com' });
    const res = await listAdminUsers(getRequest('/api/v1/admin/users', authHeaders(token)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.some((u: any) => u.email === 'listed@example.com')).toBe(true);
    expect(data[0].password).toBeUndefined();
  });

  it('creates a new user via the admin API', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const res = await createAdminUser(
      jsonRequest('/api/v1/admin/users', 'POST', {
        fullName: 'Admin Created',
        email: 'admincreated@example.com',
        username: 'admincreated',
        password: 'Password123!',
      }, authHeaders(token))
    );
    expect(res.status).toBe(201);
  });

  it('rejects creating a user with a duplicate email with 409', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    await createTestUser({ email: 'exists@example.com', username: 'existsuser' });
    const res = await createAdminUser(
      jsonRequest('/api/v1/admin/users', 'POST', {
        fullName: 'Dup', email: 'exists@example.com', username: 'differentname', password: 'Password123!',
      }, authHeaders(token))
    );
    expect(res.status).toBe(409);
  });

  it("prevents an admin from removing their own admin access", async () => {
    const { token, user } = await createTestUser({ isAdmin: true });
    const res = await updateAdminUser(
      jsonRequest(`/api/v1/admin/users/${user._id}`, 'PUT', { isAdmin: false }, authHeaders(token)),
      { params: { id: user._id.toString() } }
    );
    expect(res.status).toBe(400);
  });

  it('prevents an admin from deleting their own account', async () => {
    const { token, user } = await createTestUser({ isAdmin: true });
    const res = await deleteAdminUser(getRequest(`/api/v1/admin/users/${user._id}`, authHeaders(token)), {
      params: { id: user._id.toString() },
    });
    expect(res.status).toBe(400);
  });

  it('lets an admin delete a different user', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const { user: otherUser } = await createTestUser({ email: 'deleteme@example.com' });
    const res = await deleteAdminUser(getRequest(`/api/v1/admin/users/${otherUser._id}`, authHeaders(token)), {
      params: { id: otherUser._id.toString() },
    });
    expect(res.status).toBe(200);
  });
});

describe('Admin bookings management', () => {
  it("lists all users' bookings, populated with user and movie info", async () => {
    const { token: adminToken } = await createTestUser({ isAdmin: true });
    const { token: customerToken } = await createTestUser({ email: 'customer@example.com' });
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
    await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
      }, authHeaders(customerToken))
    );

    const res = await listAdminBookings(getRequest('/api/v1/admin/bookings', authHeaders(adminToken)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toHaveLength(1);
    expect(data[0].user.email).toBe('customer@example.com');
  });

  it('lets an admin change a booking status to cancelled', async () => {
    const { token: adminToken } = await createTestUser({ isAdmin: true });
    const { token: customerToken } = await createTestUser({ email: 'cancelme@example.com' });
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
    const bookingRes = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
      }, authHeaders(customerToken))
    );
    const booking = await bookingRes.json();

    const res = await updateAdminBooking(
      jsonRequest(`/api/v1/admin/bookings/${booking._id}`, 'PUT', { status: 'cancelled' }, authHeaders(adminToken)),
      { params: { id: booking._id } }
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.status).toBe('cancelled');
  });

  it('lets an admin delete a booking', async () => {
    const { token: adminToken } = await createTestUser({ isAdmin: true });
    const { token: customerToken } = await createTestUser({ email: 'deletebooking@example.com' });
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
    const bookingRes = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
      }, authHeaders(customerToken))
    );
    const booking = await bookingRes.json();

    const res = await deleteAdminBooking(getRequest(`/api/v1/admin/bookings/${booking._id}`, authHeaders(adminToken)), {
      params: { id: booking._id },
    });
    expect(res.status).toBe(200);
  });

  it('returns 404 when deleting a booking that does not exist', async () => {
    const { token: adminToken } = await createTestUser({ isAdmin: true });
    const res = await deleteAdminBooking(
      getRequest('/api/v1/admin/bookings/64b6f0f0f0f0f0f0f0f0f0f0', authHeaders(adminToken)),
      { params: { id: '64b6f0f0f0f0f0f0f0f0f0f0' } }
    );
    expect(res.status).toBe(404);
  });
});

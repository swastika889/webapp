import { POST as createBooking, GET as listMyBookings } from '@/app/api/v1/bookings/route';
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

describe('POST /api/v1/bookings', () => {
  it('creates a confirmed booking with a totalPrice computed from movie price × seat count', async () => {
    const { token } = await createTestUser();
    const movie = await createTestMovie({ price: 300, auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });

    const res = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(),
        audi: 'Audi 1',
        date: '2026-08-01',
        showtime: '10:00 AM',
        seats: ['A1', 'A2'],
      }, authHeaders(token))
    );
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.status).toBe('confirmed');
    expect(data.totalPrice).toBe(600);
  });

  it('rejects an unauthenticated request with 401', async () => {
    const movie = await createTestMovie();
    const res = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(),
        audi: 'Audi 1',
        date: '2026-08-01',
        showtime: '10:00 AM',
        seats: ['A1'],
      })
    );
    expect(res.status).toBe(401);
  });

  it('rejects a booking attempt from an admin account with 403', async () => {
    const { token } = await createTestUser({ isAdmin: true });
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
    const res = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(),
        audi: 'Audi 1',
        date: '2026-08-01',
        showtime: '10:00 AM',
        seats: ['A1'],
      }, authHeaders(token))
    );
    expect(res.status).toBe(403);
  });

  it('rejects a showtime that does not exist for the chosen auditorium with 400', async () => {
    const { token } = await createTestUser();
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
    const res = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(),
        audi: 'Audi 1',
        date: '2026-08-01',
        showtime: '11:59 PM',
        seats: ['A1'],
      }, authHeaders(token))
    );
    expect(res.status).toBe(400);
  });

  it('rejects a seat that is already booked for the same showtime with 409', async () => {
    const { token: token1 } = await createTestUser({ email: 'first@example.com' });
    const { token: token2 } = await createTestUser({ email: 'second@example.com' });
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });

    await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
      }, authHeaders(token1))
    );
    const res = await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
      }, authHeaders(token2))
    );
    expect(res.status).toBe(409);
  });

  it('rejects a request missing required fields with 400', async () => {
    const { token } = await createTestUser();
    const res = await createBooking(jsonRequest('/api/v1/bookings', 'POST', { seats: [] }, authHeaders(token)));
    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/bookings', () => {
  it("returns only the authenticated user's own bookings, populated with movie info", async () => {
    const { token: token1 } = await createTestUser({ email: 'owner@example.com' });
    const { token: token2 } = await createTestUser({ email: 'other@example.com' });
    const movie = await createTestMovie({ title: 'My Booking Movie', auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });

    await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
      }, authHeaders(token1))
    );
    await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A2'],
      }, authHeaders(token2))
    );

    const res = await listMyBookings(getRequest('/api/v1/bookings', authHeaders(token1)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toHaveLength(1);
    expect(data[0].seats).toEqual(['A1']);
    expect(data[0].movie.title).toBe('My Booking Movie');
  });

  it('rejects an unauthenticated request with 401', async () => {
    const res = await listMyBookings(getRequest('/api/v1/bookings'));
    expect(res.status).toBe(401);
  });
});

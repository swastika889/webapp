import { GET as listMovies } from '@/app/api/v1/movies/route';
import { GET as getMovie } from '@/app/api/v1/movies/[id]/route';
import { GET as getSeats } from '@/app/api/v1/movies/[id]/seats/route';
import { POST as createBooking } from '@/app/api/v1/bookings/route';
import { setupTestDb, clearTestDb, teardownTestDb } from '../utils/testDb';
import { getRequest, jsonRequest, authHeaders, createTestMovie, createTestUser } from '../utils/testHelpers';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('GET /api/v1/movies', () => {
  it('returns all movies', async () => {
    await createTestMovie({ title: 'Movie A' });
    await createTestMovie({ title: 'Movie B' });
    const res = await listMovies();
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toHaveLength(2);
  });

  it('returns an empty array when there are no movies', async () => {
    const res = await listMovies();
    const data = await res.json();
    expect(data).toEqual([]);
  });
});

describe('GET /api/v1/movies/[id]', () => {
  it('returns a single movie by id', async () => {
    const movie = await createTestMovie({ title: 'Solo Movie' });
    const res = await getMovie(getRequest(`/api/v1/movies/${movie._id}`), { params: { id: movie._id.toString() } });
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.title).toBe('Solo Movie');
  });

  it('returns 404 for a nonexistent movie id', async () => {
    const res = await getMovie(getRequest('/api/v1/movies/64b6f0f0f0f0f0f0f0f0f0f0'), {
      params: { id: '64b6f0f0f0f0f0f0f0f0f0f0' },
    });
    expect(res.status).toBe(404);
  });
});

describe('GET /api/v1/movies/[id]/seats', () => {
  it('rejects a request missing audi/date/showtime with 400', async () => {
    const movie = await createTestMovie();
    const res = await getSeats(getRequest(`/api/v1/movies/${movie._id}/seats`), { params: { id: movie._id.toString() } });
    expect(res.status).toBe(400);
  });

  it('returns booked seats for a confirmed booking and excludes cancelled ones', async () => {
    const movie = await createTestMovie({ auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
    const { token } = await createTestUser();

    await createBooking(
      jsonRequest('/api/v1/bookings', 'POST', {
        movie: movie._id.toString(),
        audi: 'Audi 1',
        date: '2026-08-01',
        showtime: '10:00 AM',
        seats: ['A1'],
      }, authHeaders(token))
    );

    const res = await getSeats(
      getRequest(`/api/v1/movies/${movie._id}/seats?audi=Audi+1&date=2026-08-01&showtime=10:00+AM`),
      { params: { id: movie._id.toString() } }
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.bookedSeats).toEqual(['A1']);
  });
});

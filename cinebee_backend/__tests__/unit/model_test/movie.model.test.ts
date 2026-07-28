import Movie from '@/models/Movie';
import { setupTestDb, clearTestDb, teardownTestDb } from '../../utils/testDb';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('Movie model', () => {
  it('applies defaults: status now_showing and price 250', async () => {
    const movie = await Movie.create({
      title: 'Default Movie',
      description: 'A movie with only required fields set.',
      releaseYear: 2026,
      durationMinutes: 100,
    });
    expect(movie.status).toBe('now_showing');
    expect(movie.price).toBe(250);
    expect(movie.genre).toEqual([]);
  });

  it('rejects a document missing a required field', async () => {
    await expect(Movie.create({ title: 'No Description' } as any)).rejects.toThrow();
  });

  it('rejects a rating above the maximum of 10', async () => {
    await expect(
      Movie.create({
        title: 'Too Good', description: 'x', releaseYear: 2026, durationMinutes: 90, rating: 15,
      })
    ).rejects.toThrow();
  });

  it('rejects a status outside the allowed enum values', async () => {
    await expect(
      Movie.create({
        title: 'Bad Status', description: 'x', releaseYear: 2026, durationMinutes: 90, status: 'archived' as any,
      })
    ).rejects.toThrow();
  });

  it('stores auditoriums as embedded subdocuments', async () => {
    const movie = await Movie.create({
      title: 'With Audis',
      description: 'x',
      releaseYear: 2026,
      durationMinutes: 90,
      auditoriums: [{ name: 'Audi 1', rows: 5, seatsPerRow: 6, showtimes: ['10:00 AM'] }],
    });
    expect(movie.auditoriums).toHaveLength(1);
    expect(movie.auditoriums[0].name).toBe('Audi 1');
  });
});

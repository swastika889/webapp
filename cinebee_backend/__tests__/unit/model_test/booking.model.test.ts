import mongoose from 'mongoose';
import Booking from '@/models/Booking';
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

function fakeId() {
  return new mongoose.Types.ObjectId();
}

describe('Booking model', () => {
  it('applies defaults: status confirmed and paymentStatus unpaid', async () => {
    const booking = await Booking.create({
      user: fakeId(),
      movie: fakeId(),
      audi: 'Audi 1',
      date: '2026-08-01',
      showtime: '10:00 AM',
      seats: ['A1'],
      totalPrice: 300,
    });
    expect(booking.status).toBe('confirmed');
    expect(booking.paymentStatus).toBe('unpaid');
    expect(booking.khaltiPidx).toBeNull();
  });

  it('rejects a document missing a required field', async () => {
    await expect(
      Booking.create({ user: fakeId(), movie: fakeId(), audi: 'Audi 1', date: '2026-08-01' } as any)
    ).rejects.toThrow();
  });

  it('defaults seats to an empty array when omitted (Mongoose does not treat required arrays as non-empty; that check lives in the API route)', async () => {
    const booking = await Booking.create({
      user: fakeId(), movie: fakeId(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', totalPrice: 100,
    } as any);
    expect(booking.seats).toEqual([]);
  });

  it('rejects a paymentStatus outside the allowed enum values', async () => {
    await expect(
      Booking.create({
        user: fakeId(), movie: fakeId(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM',
        seats: ['A1'], totalPrice: 100, paymentStatus: 'refunded' as any,
      })
    ).rejects.toThrow();
  });
});

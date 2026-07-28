jest.mock('@/lib/khalti', () => require('../__mocks__/khalti'));

import { POST as initiatePayment } from '@/app/api/v1/payments/khalti/initiate/route';
import { POST as verifyPayment } from '@/app/api/v1/payments/khalti/verify/route';
import { POST as createBooking } from '@/app/api/v1/bookings/route';
import Booking from '@/models/Booking';
import { khaltiInitiate, khaltiLookup } from '@/lib/khalti';
import { setupTestDb, clearTestDb, teardownTestDb } from '../utils/testDb';
import { jsonRequest, authHeaders, createTestUser, createTestMovie } from '../utils/testHelpers';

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

async function makeBooking(token: string, price = 300) {
  const movie = await createTestMovie({ price, auditoriums: [{ name: 'Audi 1', showtimes: ['10:00 AM'] }] });
  const res = await createBooking(
    jsonRequest('/api/v1/bookings', 'POST', {
      movie: movie._id.toString(), audi: 'Audi 1', date: '2026-08-01', showtime: '10:00 AM', seats: ['A1'],
    }, authHeaders(token))
  );
  return res.json();
}

describe('POST /api/v1/payments/khalti/initiate', () => {
  it('starts a Khalti payment session and marks the booking as pending', async () => {
    const { token } = await createTestUser();
    const booking = await makeBooking(token, 300);

    (khaltiInitiate as jest.Mock).mockResolvedValue({
      pidx: 'test-pidx-1', payment_url: 'https://test-pay.khalti.com/?pidx=test-pidx-1', expires_at: '', expires_in: 3600,
    });

    const res = await initiatePayment(jsonRequest('/api/v1/payments/khalti/initiate', 'POST', { bookingId: booking._id }, authHeaders(token)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.payment_url).toContain('test-pay.khalti.com');
    expect(khaltiInitiate).toHaveBeenCalledWith(expect.objectContaining({ amount: 30000 }));

    const updated = await Booking.findById(booking._id);
    expect(updated?.paymentStatus).toBe('pending');
    expect(updated?.khaltiPidx).toBe('test-pidx-1');
  });

  it('rejects a request for a booking that belongs to someone else with 404', async () => {
    const { token: ownerToken } = await createTestUser({ email: 'owner2@example.com' });
    const { token: strangerToken } = await createTestUser({ email: 'stranger@example.com' });
    const booking = await makeBooking(ownerToken);

    const res = await initiatePayment(
      jsonRequest('/api/v1/payments/khalti/initiate', 'POST', { bookingId: booking._id }, authHeaders(strangerToken))
    );
    expect(res.status).toBe(404);
    expect(khaltiInitiate).not.toHaveBeenCalled();
  });

  it('rejects initiating payment for an already-paid booking with 400', async () => {
    const { token } = await createTestUser();
    const booking = await makeBooking(token);
    await Booking.findByIdAndUpdate(booking._id, { paymentStatus: 'paid' });

    const res = await initiatePayment(jsonRequest('/api/v1/payments/khalti/initiate', 'POST', { bookingId: booking._id }, authHeaders(token)));
    expect(res.status).toBe(400);
  });

  it('rejects an unauthenticated request with 401', async () => {
    const res = await initiatePayment(jsonRequest('/api/v1/payments/khalti/initiate', 'POST', { bookingId: 'x' }));
    expect(res.status).toBe(401);
  });
});

describe('POST /api/v1/payments/khalti/verify', () => {
  it('marks the booking as paid when Khalti reports status Completed', async () => {
    const { token } = await createTestUser();
    const booking = await makeBooking(token);
    await Booking.findByIdAndUpdate(booking._id, { khaltiPidx: 'pidx-complete', paymentStatus: 'pending' });

    (khaltiLookup as jest.Mock).mockResolvedValue({ pidx: 'pidx-complete', total_amount: 30000, status: 'Completed', transaction_id: 'txn-1' });

    const res = await verifyPayment(jsonRequest('/api/v1/payments/khalti/verify', 'POST', { pidx: 'pidx-complete' }, authHeaders(token)));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.status).toBe('Completed');

    const updated = await Booking.findById(booking._id);
    expect(updated?.paymentStatus).toBe('paid');
    expect(updated?.khaltiTransactionId).toBe('txn-1');
  });

  it('cancels the booking when Khalti reports a non-Completed status', async () => {
    const { token } = await createTestUser();
    const booking = await makeBooking(token);
    await Booking.findByIdAndUpdate(booking._id, { khaltiPidx: 'pidx-cancel', paymentStatus: 'pending' });

    (khaltiLookup as jest.Mock).mockResolvedValue({ pidx: 'pidx-cancel', total_amount: 30000, status: 'User canceled', transaction_id: null });

    const res = await verifyPayment(jsonRequest('/api/v1/payments/khalti/verify', 'POST', { pidx: 'pidx-cancel' }, authHeaders(token)));
    expect(res.status).toBe(200);

    const updated = await Booking.findById(booking._id);
    expect(updated?.paymentStatus).toBe('failed');
    expect(updated?.status).toBe('cancelled');
  });

  it('returns 404 when no booking matches the given pidx for this user', async () => {
    const { token } = await createTestUser();
    const res = await verifyPayment(jsonRequest('/api/v1/payments/khalti/verify', 'POST', { pidx: 'unknown-pidx' }, authHeaders(token)));
    expect(res.status).toBe(404);
    expect(khaltiLookup).not.toHaveBeenCalled();
  });

  it('does not call Khalti again if the booking is already marked paid', async () => {
    const { token } = await createTestUser();
    const booking = await makeBooking(token);
    await Booking.findByIdAndUpdate(booking._id, { khaltiPidx: 'pidx-already-paid', paymentStatus: 'paid' });

    const res = await verifyPayment(jsonRequest('/api/v1/payments/khalti/verify', 'POST', { pidx: 'pidx-already-paid' }, authHeaders(token)));
    expect(res.status).toBe(200);
    expect(khaltiLookup).not.toHaveBeenCalled();
  });
});

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import Movie from '@/models/Movie';
import { requireAuth } from '@/lib/auth';
import { khaltiInitiate } from '@/lib/khalti';

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { bookingId } = await req.json();
    if (!bookingId) {
      return NextResponse.json({ error: 'bookingId is required' }, { status: 400 });
    }

    await connectDB();

    const booking = await Booking.findById(bookingId);
    if (!booking || booking.user.toString() !== user._id.toString()) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    if (booking.status !== 'confirmed' || booking.paymentStatus === 'paid') {
      return NextResponse.json({ error: 'This booking is not payable' }, { status: 400 });
    }

    const movie = await Movie.findById(booking.movie);

    const initiated = await khaltiInitiate({
      amount: Math.round(booking.totalPrice * 100),
      purchase_order_id: booking._id.toString(),
      purchase_order_name: movie ? `${movie.title} - ${booking.seats.join(', ')}` : 'CineBee Ticket',
      return_url: `${FRONTEND_ORIGIN}/payment/callback`,
      website_url: FRONTEND_ORIGIN,
      customer_info: { name: user.fullName, email: user.email },
    });

    booking.paymentStatus = 'pending';
    booking.paymentMethod = 'khalti';
    booking.khaltiPidx = initiated.pidx;
    await booking.save();

    return NextResponse.json({ payment_url: initiated.payment_url, pidx: initiated.pidx });
  } catch (err: any) {
    console.error('Khalti initiate error:', err);
    return NextResponse.json({ error: err.message || 'Failed to start payment' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import { requireAuth } from '@/lib/auth';
import { khaltiLookup } from '@/lib/khalti';

export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { pidx } = await req.json();
    if (!pidx) {
      return NextResponse.json({ error: 'pidx is required' }, { status: 400 });
    }

    await connectDB();

    const booking = await Booking.findOne({ khaltiPidx: pidx, user: user._id }).populate('movie', 'title poster');
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found for this payment' }, { status: 404 });
    }

    if (booking.paymentStatus === 'paid') {
      return NextResponse.json({ status: 'Completed', booking });
    }

    const lookup = await khaltiLookup(pidx);

    if (lookup.status === 'Completed') {
      booking.paymentStatus = 'paid';
      booking.khaltiTransactionId = lookup.transaction_id;
    } else if (lookup.status === 'Pending' || lookup.status === 'Initiated') {
      // leave as pending; caller can retry verification later
    } else {
      booking.paymentStatus = 'failed';
      booking.status = 'cancelled';
    }
    await booking.save();

    return NextResponse.json({ status: lookup.status, booking });
  } catch (err: any) {
    console.error('Khalti verify error:', err);
    return NextResponse.json({ error: err.message || 'Failed to verify payment' }, { status: 500 });
  }
}

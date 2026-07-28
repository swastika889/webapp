import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { searchParams } = new URL(req.url);
  const audi = searchParams.get('audi');
  const date = searchParams.get('date');
  const showtime = searchParams.get('showtime');

  if (!audi || !date || !showtime) {
    return NextResponse.json({ error: 'audi, date and showtime query params are required' }, { status: 400 });
  }

  await connectDB();
  const bookings = await Booking.find({
    movie: params.id,
    audi,
    date,
    showtime,
    status: 'confirmed',
  }).select('seats');

  const bookedSeats = bookings.flatMap((b) => b.seats);

  return NextResponse.json({ bookedSeats });
}

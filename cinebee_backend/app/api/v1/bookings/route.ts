import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import Movie from '@/models/Movie';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const bookings = await Booking.find({ user: user._id })
    .sort({ createdAt: -1 })
    .populate('movie', 'title poster');

  return NextResponse.json(bookings);
}

export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (user.isAdmin) {
    return NextResponse.json({ error: 'Admin accounts cannot book tickets' }, { status: 403 });
  }

  try {
    const { movie: movieId, audi, date, showtime, seats } = await req.json();

    if (!movieId || !audi || !date || !showtime || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json(
        { error: 'movie, audi, date, showtime and at least one seat are required' },
        { status: 400 }
      );
    }

    await connectDB();

    const movieDoc = await Movie.findById(movieId);
    if (!movieDoc) {
      return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
    }

    const auditorium = movieDoc.auditoriums.find((a) => a.name === audi);
    if (!auditorium || !auditorium.showtimes.includes(showtime)) {
      return NextResponse.json({ error: 'Invalid auditorium or showtime for this movie' }, { status: 400 });
    }

    const existing = await Booking.find({
      movie: movieId,
      audi,
      date,
      showtime,
      status: 'confirmed',
    }).select('seats');
    const takenSeats = new Set(existing.flatMap((b) => b.seats));
    const conflict = seats.find((s: string) => takenSeats.has(s));
    if (conflict) {
      return NextResponse.json({ error: `Seat ${conflict} is no longer available` }, { status: 409 });
    }

    const booking = await Booking.create({
      user: user._id,
      movie: movieId,
      audi,
      date,
      showtime,
      seats,
      totalPrice: movieDoc.price * seats.length,
      status: 'confirmed',
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (err) {
    console.error('Booking create error:', err);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import User from '@/models/User';
import Movie from '@/models/Movie';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  await connectDB();
  const bookings = await Booking.find()
    .populate('user', 'fullName email username')
    .populate('movie', 'title poster')
    .sort({ createdAt: -1 });

  return NextResponse.json(bookings);
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { user, movie, audi, date, showtime, seats, status } = body;

    if (!user || !movie || !audi || !date || !showtime || !Array.isArray(seats) || seats.length === 0) {
      return NextResponse.json(
        { error: 'user, movie, audi, date, showtime and at least one seat are required' },
        { status: 400 }
      );
    }

    await connectDB();

    const [userDoc, movieDoc] = await Promise.all([User.findById(user), Movie.findById(movie)]);
    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (!movieDoc) {
      return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
    }

    const totalPrice = body.totalPrice !== undefined ? Number(body.totalPrice) : movieDoc.price * seats.length;

    const booking = await Booking.create({
      user,
      movie,
      audi,
      date,
      showtime,
      seats,
      totalPrice,
      status: status || 'confirmed',
    });

    const populated = await booking.populate([
      { path: 'user', select: 'fullName email username' },
      { path: 'movie', select: 'title poster' },
    ]);

    return NextResponse.json(populated, { status: 201 });
  } catch (err) {
    console.error('Admin booking create error:', err);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}

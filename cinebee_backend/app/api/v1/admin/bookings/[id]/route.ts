import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import User from '@/models/User';
import Movie from '@/models/Movie';
import { requireAdmin } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const body = await req.json();
    await connectDB();
    const updates: Record<string, unknown> = {};

    if (body.user !== undefined) {
      const userDoc = await User.findById(body.user);
      if (!userDoc) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      updates.user = body.user;
    }
    if (body.movie !== undefined) {
      const movieDoc = await Movie.findById(body.movie);
      if (!movieDoc) {
        return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
      }
      updates.movie = body.movie;
    }
    if (body.audi !== undefined) updates.audi = body.audi;
    if (body.date !== undefined) updates.date = body.date;
    if (body.showtime !== undefined) updates.showtime = body.showtime;
    if (body.seats !== undefined) {
      if (!Array.isArray(body.seats) || body.seats.length === 0) {
        return NextResponse.json({ error: 'seats must be a non-empty array' }, { status: 400 });
      }
      updates.seats = body.seats;
    }
    if (body.totalPrice !== undefined) updates.totalPrice = Number(body.totalPrice);
    if (body.status !== undefined) updates.status = body.status;

    const booking = await Booking.findByIdAndUpdate(params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('user', 'fullName email username')
      .populate('movie', 'title poster');

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (err) {
    console.error('Admin booking update error:', err);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  await connectDB();
  const booking = await Booking.findByIdAndDelete(params.id);
  if (!booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

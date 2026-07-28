import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Movie from '@/models/Movie';
import { requireAdmin } from '@/lib/auth';

const EDITABLE_FIELDS = [
  'title',
  'genre',
  'description',
  'releaseYear',
  'durationMinutes',
  'rating',
  'language',
  'poster',
  'trailerUrl',
  'cast',
  'director',
  'status',
  'auditoriums',
  'price',
] as const;

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const updates: Record<string, unknown> = {};
    for (const field of EDITABLE_FIELDS) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    await connectDB();
    const movie = await Movie.findByIdAndUpdate(params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!movie) {
      return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
    }

    return NextResponse.json(movie);
  } catch (err) {
    console.error('Admin movie update error:', err);
    return NextResponse.json({ error: 'Failed to update movie' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  await connectDB();
  const movie = await Movie.findByIdAndDelete(params.id);
  if (!movie) {
    return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

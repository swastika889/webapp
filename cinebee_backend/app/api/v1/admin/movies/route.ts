import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Movie from '@/models/Movie';
import { requireAdmin } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, description, releaseYear, durationMinutes } = body;

    if (!title || !description || !releaseYear || !durationMinutes) {
      return NextResponse.json(
        { error: 'title, description, releaseYear and durationMinutes are required' },
        { status: 400 }
      );
    }

    await connectDB();
    const movie = await Movie.create({
      title,
      genre: body.genre || [],
      description,
      releaseYear,
      durationMinutes,
      rating: body.rating ?? 0,
      language: body.language || 'English',
      poster: body.poster || '',
      trailerUrl: body.trailerUrl || '',
      cast: body.cast || [],
      director: body.director || '',
      status: body.status === 'coming_soon' ? 'coming_soon' : 'now_showing',
      auditoriums: body.auditoriums || [],
      price: body.price ?? 250,
    });

    return NextResponse.json(movie, { status: 201 });
  } catch (err) {
    console.error('Admin movie create error:', err);
    return NextResponse.json({ error: 'Failed to create movie' }, { status: 500 });
  }
}

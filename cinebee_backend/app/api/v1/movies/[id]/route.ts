import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Movie from '@/models/Movie';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const movie = await Movie.findById(params.id);
  if (!movie) {
    return NextResponse.json({ error: 'Movie not found' }, { status: 404 });
  }
  return NextResponse.json(movie);
}

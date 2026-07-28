import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Movie from '@/models/Movie';

export async function GET() {
  await connectDB();
  const movies = await Movie.find().sort({ createdAt: -1 });
  return NextResponse.json(movies);
}

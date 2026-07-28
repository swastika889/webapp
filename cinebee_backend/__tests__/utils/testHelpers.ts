import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import User, { IUser } from '@/models/User';
import Movie, { IMovie } from '@/models/Movie';
import { signToken } from '@/lib/auth';

const BASE_URL = 'http://localhost:4000';

export function jsonRequest(path: string, method: string, body?: unknown, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function getRequest(path: string, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(`${BASE_URL}${path}`, { method: 'GET', headers });
}

export function formRequest(path: string, method: string, formData: FormData, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(`${BASE_URL}${path}`, { method, headers, body: formData });
}

export function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

interface CreateUserOptions {
  fullName?: string;
  email?: string;
  username?: string;
  password?: string;
  isAdmin?: boolean;
}

let userCounter = 0;

export async function createTestUser(options: CreateUserOptions = {}): Promise<{ user: IUser; token: string; rawPassword: string }> {
  userCounter += 1;
  const rawPassword = options.password || 'Password123!';
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  const user = await User.create({
    fullName: options.fullName || `Test User ${userCounter}`,
    email: options.email || `testuser${userCounter}@example.com`,
    username: options.username || `testuser${userCounter}`,
    password: hashedPassword,
    isAdmin: options.isAdmin || false,
  });

  const token = signToken({ userId: user._id.toString() });
  return { user, token, rawPassword };
}

interface CreateMovieOptions {
  title?: string;
  price?: number;
  status?: 'now_showing' | 'coming_soon';
  auditoriums?: Array<{ name: string; rows?: number; seatsPerRow?: number; showtimes: string[] }>;
}

let movieCounter = 0;

export async function createTestMovie(options: CreateMovieOptions = {}): Promise<IMovie> {
  movieCounter += 1;
  return Movie.create({
    title: options.title || `Test Movie ${movieCounter}`,
    genre: ['Drama'],
    description: 'A test movie used for automated testing.',
    releaseYear: 2026,
    durationMinutes: 120,
    rating: 7.5,
    language: 'English',
    poster: '/posters/test-movie.svg',
    cast: ['Test Actor'],
    director: 'Test Director',
    status: options.status || 'now_showing',
    auditoriums: options.auditoriums || [
      { name: 'Audi 1', rows: 5, seatsPerRow: 6, showtimes: ['10:00 AM', '2:00 PM'] },
    ],
    price: options.price ?? 300,
  });
}

export async function readJson(res: Response): Promise<any> {
  return res.json();
}

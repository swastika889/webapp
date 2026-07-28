import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  await connectDB();
  const users = await User.find().select('-password').sort({ createdAt: -1 });

  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const { fullName, email, username, password, isAdmin } = await req.json();

    if (!fullName || !email || !username || !password) {
      return NextResponse.json(
        { error: 'fullName, email, username and password are required' },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    await connectDB();
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email: String(email).toLowerCase().trim(),
      username: String(username).toLowerCase().trim(),
      password: hashedPassword,
      isAdmin: Boolean(isAdmin),
    });

    return NextResponse.json(
      {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        isAdmin: user.isAdmin,
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json({ error: 'A user with this email or username already exists' }, { status: 409 });
    }
    console.error('Admin user create error:', err);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

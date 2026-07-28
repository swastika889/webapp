import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { requireAdmin } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const body = await req.json();

    if (params.id === admin._id.toString() && body.isAdmin === false) {
      return NextResponse.json({ error: 'You cannot remove your own admin access' }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body.fullName !== undefined) updates.fullName = body.fullName;
    if (body.email !== undefined) updates.email = String(body.email).toLowerCase().trim();
    if (body.username !== undefined) updates.username = String(body.username).toLowerCase().trim();
    if (body.isAdmin !== undefined) updates.isAdmin = Boolean(body.isAdmin);
    if (body.password) {
      if (body.password.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
      }
      updates.password = await bcrypt.hash(body.password, 10);
    }

    await connectDB();
    const user = await User.findByIdAndUpdate(params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json({ error: 'A user with this email or username already exists' }, { status: 409 });
    }
    console.error('Admin user update error:', err);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  if (params.id === admin._id.toString()) {
    return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 });
  }

  await connectDB();
  const user = await User.findByIdAndDelete(params.id);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}

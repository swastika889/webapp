import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { writeFile } from 'fs/promises';
import path from 'path';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';

export async function PUT(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(payload.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const formData = await req.formData();
    const fullName = formData.get('fullName');
    const email = formData.get('email');
    const password = formData.get('password');
    const avatar = formData.get('avatar');

    if (typeof fullName === 'string' && fullName.trim()) {
      user.fullName = fullName.trim();
    }
    if (typeof email === 'string' && email.trim()) {
      user.email = email.trim().toLowerCase();
    }
    if (typeof password === 'string' && password) {
      if (password.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
      }
      user.password = await bcrypt.hash(password, 10);
    }
    if (avatar instanceof File && avatar.size > 0) {
      const bytes = Buffer.from(await avatar.arrayBuffer());
      const ext = path.extname(avatar.name) || '.jpg';
      const filename = `${user._id}-${Date.now()}${ext}`;
      await writeFile(path.join(process.cwd(), 'public', 'uploads', filename), bytes);
      user.avatar = filename;
    }

    await user.save();

    return NextResponse.json({
      id: user._id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      avatar: user.avatar,
      isAdmin: user.isAdmin,
    });
  } catch (err: any) {
    if (err?.code === 11000) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
    }
    console.error('Update error:', err);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

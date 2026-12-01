import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : user.name;
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const studentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
    const department = typeof body.department === 'string' ? body.department.trim() : '';
    const residence = typeof body.residence === 'string' ? body.residence.trim() : '';

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Full name must be at least 2 characters.' }, { status: 400 });
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(
      user.id,
      { $set: { name, phone, studentId, department, residence } },
      { returnDocument: 'after', runValidators: true }
    ).lean();

    return NextResponse.json({
      user: {
        ...user,
        name: updated.name,
        phone: updated.phone || '',
        studentId: updated.studentId || '',
        department: updated.department || '',
        residence: updated.residence || '',
      },
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}

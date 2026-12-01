import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { getLeaderboard, sanitizeActivities } from '@/lib/campaign';
import User from '@/models/User';
import ActivityLog from '@/models/ActivityLog';

export async function GET(request, context) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid participant ID.' }, { status: 400 });
    }

    await connectDB();
    const participant = await User.findOne({ _id: id, role: 'participant' })
      .select('name email totalPoints phone studentId department residence createdAt')
      .lean();

    if (!participant) {
      return NextResponse.json({ error: 'Participant not found.' }, { status: 404 });
    }

    const [logs, leaderboard] = await Promise.all([
      ActivityLog.find({ userId: id }).sort({ date: -1 }).lean(),
      getLeaderboard(),
    ]);

    const rankEntry = leaderboard.find((item) => item.id === id);

    return NextResponse.json({
      participant: {
        id: participant._id.toString(),
        name: participant.name,
        email: participant.email,
        totalPoints: participant.totalPoints || 0,
        phone: participant.phone || '',
        studentId: participant.studentId || '',
        department: participant.department || '',
        residence: participant.residence || '',
        rank: rankEntry ? rankEntry.rank : null,
        joinedAt: participant.createdAt,
      },
      history: logs.map((log) => ({
        id: log._id.toString(),
        date: log.date,
        activities: sanitizeActivities(log.activities),
        dailyPoints: log.dailyPoints,
        updatedAt: log.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get participant details error:', error);
    return NextResponse.json({ error: 'Failed to load participant details.' }, { status: 500 });
  }
}

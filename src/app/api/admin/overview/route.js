import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { getCampaignStatus, getLeaderboard, getOrCreateCampaign, getTodayDateString } from '@/lib/campaign';
import ActivityLog from '@/models/ActivityLog';
import User from '@/models/User';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    await connectDB();
    const [campaign, leaderboard, userProfiles, logStats] = await Promise.all([
      getOrCreateCampaign(),
      getLeaderboard(),
      User.find({ role: 'participant' })
        .select('phone studentId department residence')
        .lean(),
      ActivityLog.aggregate([
        {
          $group: {
            _id: null,
            totalLogs: { $sum: 1 },
            totalPointsEarned: { $sum: '$dailyPoints' },
          },
        },
      ]),
    ]);

    const profileMap = new Map(
      userProfiles.map((u) => [
        u._id.toString(),
        {
          phone: u.phone || '',
          studentId: u.studentId || '',
          department: u.department || '',
          residence: u.residence || '',
        },
      ])
    );

    const participants = leaderboard.map((entry) => ({
      ...entry,
      ...(profileMap.get(entry.id) || {
        phone: '',
        studentId: '',
        department: '',
        residence: '',
      }),
    }));

    const today = getTodayDateString();
    const status = getCampaignStatus(campaign, today);
    const totalParticipants = participants.length;
    const totalPointsEarned = logStats[0]?.totalPointsEarned || 0;
    const totalLogs = logStats[0]?.totalLogs || 0;
    const averagePoints = totalParticipants > 0 ? Number((totalPointsEarned / totalParticipants).toFixed(1)) : 0;

    return NextResponse.json({
      campaign,
      status,
      today,
      stats: {
        totalParticipants,
        totalLogs,
        totalPointsEarned,
        averagePoints,
      },
      participants,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    return NextResponse.json({ error: 'Failed to load admin overview.' }, { status: 500 });
  }
}

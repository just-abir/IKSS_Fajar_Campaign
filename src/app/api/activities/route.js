import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import {
  calculateDailyPoints,
  getCampaignStatus,
  getLeaderboard,
  getOrCreateCampaign,
  getTodayDateString,
  recalculateUserTotalPoints,
  sanitizeActivities,
} from '@/lib/campaign';
import ActivityLog from '@/models/ActivityLog';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const campaign = await getOrCreateCampaign();
    const today = getTodayDateString();
    const status = getCampaignStatus(campaign, today);

    const logs = await ActivityLog.find({ userId: user.id })
      .sort({ date: -1 })
      .lean();

    const todayLog = logs.find((log) => log.date === today) || null;
    const todayActivities = sanitizeActivities(todayLog?.activities || {});
    const todayPoints = todayLog ? todayLog.dailyPoints : 0;

    let rank = null;
    if (user.role === 'participant') {
      const leaderboard = await getLeaderboard();
      const entry = leaderboard.find((item) => item.id === user.id);
      rank = entry ? entry.rank : null;
    }

    return NextResponse.json({
      today,
      campaign,
      status,
      todayActivities,
      todayPoints,
      totalPoints: user.totalPoints,
      rank,
      history: logs.map((log) => ({
        id: log._id.toString(),
        date: log.date,
        activities: sanitizeActivities(log.activities),
        dailyPoints: log.dailyPoints,
        updatedAt: log.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get activities error:', error);
    return NextResponse.json({ error: 'Failed to load activities.' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'participant') {
      return NextResponse.json(
        { error: 'Only registered participants can track daily activities.' },
        { status: 403 }
      );
    }

    await connectDB();
    const campaign = await getOrCreateCampaign();
    const today = getTodayDateString();
    const status = getCampaignStatus(campaign, today);

    if (!status.canUpdate) {
      return NextResponse.json({ error: status.reason }, { status: 403 });
    }

    const body = await request.json();
    const requestedDate = typeof body.date === 'string' ? body.date : today;
    if (requestedDate !== today) {
      return NextResponse.json(
        { error: 'You can only update today’s checklist. Previous days are locked.' },
        { status: 403 }
      );
    }

    const cleanActivities = sanitizeActivities(body.activities || {});
    const dailyPoints = calculateDailyPoints(cleanActivities);

    const updatedLog = await ActivityLog.findOneAndUpdate(
      { userId: user.id, date: today },
      {
        $set: {
          activities: cleanActivities,
          dailyPoints,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    ).lean();

    const totalPoints = await recalculateUserTotalPoints(user.id);
    const leaderboard = await getLeaderboard();
    const entry = leaderboard.find((item) => item.id === user.id);

    return NextResponse.json({
      date: updatedLog.date,
      activities: sanitizeActivities(updatedLog.activities),
      dailyPoints: updatedLog.dailyPoints,
      totalPoints,
      rank: entry ? entry.rank : null,
    });
  } catch (error) {
    console.error('Update activities error:', error);
    return NextResponse.json({ error: 'Failed to update checklist.' }, { status: 500 });
  }
}

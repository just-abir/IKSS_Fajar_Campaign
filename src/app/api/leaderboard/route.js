import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getCampaignStatus, getLeaderboard, getOrCreateCampaign, getTodayDateString } from '@/lib/campaign';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [campaign, leaderboard] = await Promise.all([
      getOrCreateCampaign(),
      getLeaderboard(),
    ]);
    const today = getTodayDateString();
    const status = getCampaignStatus(campaign, today);
    const currentUserEntry = leaderboard.find((item) => item.id === user.id) || null;

    return NextResponse.json({
      leaderboard,
      currentUserEntry,
      totalParticipants: leaderboard.length,
      campaign,
      status,
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json({ error: 'Failed to load leaderboard.' }, { status: 500 });
  }
}

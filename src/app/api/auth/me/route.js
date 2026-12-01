import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getCampaignStatus, getLeaderboard, getOrCreateCampaign, getTodayDateString } from '@/lib/campaign';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const campaign = await getOrCreateCampaign();
    const today = getTodayDateString();
    const status = getCampaignStatus(campaign, today);

    let rank = null;
    if (user.role === 'participant') {
      const leaderboard = await getLeaderboard();
      const entry = leaderboard.find((item) => item.id === user.id);
      rank = entry ? entry.rank : null;
    }

    return NextResponse.json({
      user: { ...user, rank },
      campaign,
      status,
      today,
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}

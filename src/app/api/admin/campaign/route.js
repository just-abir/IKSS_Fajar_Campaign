import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { getCampaignDurationDays, getCampaignStatus, getOrCreateCampaign, getTodayDateString } from '@/lib/campaign';
import Campaign from '@/models/Campaign';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const body = await request.json();
    const existing = await getOrCreateCampaign();

    const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title;
    const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : existing.startDate;
    const endDate = typeof body.endDate === 'string' ? body.endDate.trim() : existing.endDate;
    const isActive = typeof body.isActive === 'boolean' ? body.isActive : existing.isActive;

    if (!DATE_REGEX.test(startDate) || !DATE_REGEX.test(endDate)) {
      return NextResponse.json({ error: 'Dates must be in YYYY-MM-DD format.' }, { status: 400 });
    }
    if (startDate > endDate) {
      return NextResponse.json({ error: 'Start date cannot be after end date.' }, { status: 400 });
    }

    await connectDB();
    const updated = await Campaign.findOneAndUpdate(
      { key: 'default' },
      { $set: { title, startDate, endDate, isActive } },
      { upsert: true, returnDocument: 'after' }
    ).lean();

    const campaign = {
      id: updated._id.toString(),
      title: updated.title,
      startDate: updated.startDate,
      endDate: updated.endDate,
      isActive: updated.isActive,
      durationDays: getCampaignDurationDays(updated.startDate, updated.endDate),
    };
    const status = getCampaignStatus(campaign, getTodayDateString());

    return NextResponse.json({ campaign, status });
  } catch (error) {
    console.error('Update campaign error:', error);
    return NextResponse.json({ error: 'Failed to update campaign settings.' }, { status: 500 });
  }
}

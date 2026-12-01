import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import {
  ACTIVITY_KEYS,
  isSalahKey,
  normalizeSalahValue,
  calculateDailyPoints,
} from '@/lib/constants';
import Campaign from '@/models/Campaign';
import ActivityLog from '@/models/ActivityLog';
import User from '@/models/User';

export function getTodayDateString() {
  const timeZone = process.env.CAMPAIGN_TIMEZONE || 'Asia/Dhaka';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDaysToDateString(dateStr, days) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

export function getCampaignDurationDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(0, diff);
}

export async function getOrCreateCampaign() {
  await connectDB();
  let campaign = await Campaign.findOne({ key: 'default' }).lean();
  if (!campaign) {
    const startDate = getTodayDateString();
    const endDate = addDaysToDateString(startDate, 29);
    campaign = await Campaign.create({
      key: 'default',
      title: '30-Day Fajr Campaign',
      startDate,
      endDate,
      isActive: true,
    });
    campaign = campaign.toObject();
  }
  return {
    id: campaign._id.toString(),
    title: campaign.title,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    isActive: campaign.isActive,
    durationDays: getCampaignDurationDays(campaign.startDate, campaign.endDate),
  };
}

export function getCampaignStatus(campaign, todayStr = getTodayDateString()) {
  if (!campaign.isActive) {
    return {
      canUpdate: false,
      statusCode: 'inactive',
      statusLabel: 'Closed by Admin',
      reason: 'The campaign has been closed by the admin. Activity updates are disabled, but records and the leaderboard remain visible.',
    };
  }
  if (todayStr < campaign.startDate) {
    return {
      canUpdate: false,
      statusCode: 'upcoming',
      statusLabel: 'Not Started Yet',
      reason: `The campaign starts on ${campaign.startDate}. You cannot log activities before the start date.`,
    };
  }
  if (todayStr > campaign.endDate) {
    return {
      canUpdate: false,
      statusCode: 'ended',
      statusLabel: 'Campaign Ended',
      reason: `The campaign ended on ${campaign.endDate}. Activity updates are closed, but your records and leaderboard remain available.`,
    };
  }
  return {
    canUpdate: true,
    statusCode: 'active',
    statusLabel: 'Active',
    reason: null,
  };
}

export function sanitizeActivities(input = {}) {
  const clean = {};
  for (const key of ACTIVITY_KEYS) {
    clean[key] = isSalahKey(key)
      ? normalizeSalahValue(input[key])
      : Boolean(input[key]);
  }
  return clean;
}

export { calculateDailyPoints };

export async function recalculateUserTotalPoints(userId) {
  await connectDB();
  const objectId = new mongoose.Types.ObjectId(userId);
  const result = await ActivityLog.aggregate([
    { $match: { userId: objectId } },
    { $group: { _id: '$userId', total: { $sum: '$dailyPoints' } } },
  ]);
  const totalPoints = result[0]?.total || 0;
  await User.findByIdAndUpdate(userId, { totalPoints });
  return totalPoints;
}

export async function getLeaderboard() {
  await connectDB();
  const participants = await User.find({ role: 'participant' })
    .select('name email totalPoints createdAt')
    .sort({ totalPoints: -1, name: 1 })
    .lean();

  let currentRank = 0;
  let lastPoints = null;

  return participants.map((user, index) => {
    const points = user.totalPoints || 0;
    if (lastPoints === null || points !== lastPoints) {
      currentRank = index + 1;
      lastPoints = points;
    }
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      totalPoints: points,
      rank: currentRank,
      joinedAt: user.createdAt,
    };
  });
}

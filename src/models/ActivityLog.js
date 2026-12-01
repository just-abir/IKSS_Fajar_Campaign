import mongoose from 'mongoose';
import { MAX_DAILY_POINTS } from '@/lib/constants';

const ActivityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    activities: {
      fajr: { type: mongoose.Schema.Types.Mixed, default: 'none' },
      dhuhr: { type: mongoose.Schema.Types.Mixed, default: 'none' },
      asr: { type: mongoose.Schema.Types.Mixed, default: 'none' },
      maghrib: { type: mongoose.Schema.Types.Mixed, default: 'none' },
      isha: { type: mongoose.Schema.Types.Mixed, default: 'none' },
      quran: { type: Boolean, default: false },
      hadith: { type: Boolean, default: false },
    },
    dailyPoints: {
      type: Number,
      default: 0,
      min: 0,
      max: MAX_DAILY_POINTS,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate records for the same user on the same day
ActivityLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);

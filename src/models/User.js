import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ['participant', 'admin'],
      default: 'participant',
    },
    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
    studentId: {
      type: String,
      trim: true,
      default: '',
      maxlength: [40, 'ID cannot exceed 40 characters'],
    },
    department: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Department cannot exceed 80 characters'],
    },
    residence: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Place cannot exceed 120 characters'],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.User || mongoose.model('User', UserSchema);

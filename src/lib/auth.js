import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { SESSION_COOKIE_NAME } from '@/lib/constants';
import User from '@/models/User';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || 'dev-fajr-campaign-secret-key-change-in-prod-2026';
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload;
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.userId) return null;

  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    totalPoints: user.totalPoints || 0,
    phone: user.phone || '',
    studentId: user.studentId || '',
    department: user.department || '',
    residence: user.residence || '',
    createdAt: user.createdAt,
  };
}

let adminSeedPromise = null;

export async function ensureAdminSeeded() {
  if (adminSeedPromise) return adminSeedPromise;

  adminSeedPromise = (async () => {
    await connectDB();
    const existingAdmin = await User.findOne({ role: 'admin' }).lean();
    if (existingAdmin) return;

    const email = (process.env.ADMIN_EMAIL || 'admin@fajrcampaign.edu').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const name = process.env.ADMIN_NAME || 'Campaign Admin';

    const existingByEmail = await User.findOne({ email }).lean();
    if (existingByEmail) return;

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      totalPoints: 0,
    });
  })().finally(() => {
    adminSeedPromise = null;
  });

  return adminSeedPromise;
}

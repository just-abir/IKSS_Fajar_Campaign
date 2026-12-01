'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User as UserIcon,
  Mail,
  Trophy,
  Flame,
  Calendar,
  Phone,
  IdCard,
  GraduationCap,
  MapPin,
  Save,
  Loader2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [campaign, setCampaign] = useState(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [residence, setResidence] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setUser(data.user);
        setCampaign(data.campaign);
        setName(data.user?.name || '');
        setPhone(data.user?.phone || '');
        setStudentId(data.user?.studentId || '');
        setDepartment(data.user?.department || '');
        setResidence(data.user?.residence || '');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, studentId, department, residence }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update profile.');
        return;
      }
      setUser(data.user);
      setMessage('Profile updated successfully.');
    } catch {
      setError('Network error while saving profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user) return null;

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  return (
    <AppShell user={user} campaignTitle={campaign?.title}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
          <p className="text-sm text-slate-500 mt-1">
            Your campaign account information and personal details
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <UserIcon className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-slate-500 capitalize">{user.role}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <InfoTile
              icon={<Mail className="w-5 h-5 text-slate-700" strokeWidth={2.25} />}
              label="Email Address"
              value={user.email}
              bg="bg-slate-50"
            />
            <InfoTile
              icon={<Calendar className="w-5 h-5 text-slate-700" strokeWidth={2.25} />}
              label="Joined On"
              value={joinedDate}
              bg="bg-slate-50"
            />
            <InfoTile
              icon={<Flame className="w-5 h-5 text-orange-500" />}
              label="Total Earned Points"
              value={user.totalPoints}
              bg="bg-emerald-50/70"
              bold
            />
            <InfoTile
              icon={<Trophy className="w-5 h-5 text-amber-500" />}
              label="Current Leaderboard Position"
              value={user.rank ? `#${user.rank}` : '—'}
              bg="bg-amber-50/70"
              bold
            />
            <InfoTile
              icon={<Phone className="w-5 h-5 text-sky-600" />}
              label="Phone Number"
              value={user.phone || 'Not added'}
              bg="bg-slate-50"
            />
            <InfoTile
              icon={<IdCard className="w-5 h-5 text-indigo-600" />}
              label="Student ID"
              value={user.studentId || 'Not added'}
              bg="bg-slate-50"
            />
            <InfoTile
              icon={<GraduationCap className="w-5 h-5 text-emerald-600" />}
              label="Department"
              value={user.department || 'Not added'}
              bg="bg-slate-50"
            />
            <InfoTile
              icon={<MapPin className="w-5 h-5 text-rose-500" />}
              label="Place Where You Live"
              value={user.residence || 'Not added'}
              bg="bg-slate-50"
            />
          </div>
        </div>

        {/* Edit Extra Profile Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-lg font-semibold text-slate-900 mb-1">Update Personal Details</h3>
          <p className="text-xs text-slate-500 mb-4">
            Keep your contact, student ID, department, and hall/residence up to date
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
              {message}
            </div>
          )}

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Student ID
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. 220101"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. CSE / EEE / Physics"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Place Where You Live
              </label>
              <input
                type="text"
                value={residence}
                onChange={(e) => setResidence(e.target.value)}
                placeholder="e.g. SMR Hall / Ambottola"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

function InfoTile({ icon, label, value, bg, bold = false }) {
  return (
    <div className={`flex items-center gap-3 p-3.5 rounded-xl ${bg}`}>
      <div className="shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className={`${bold ? 'text-lg font-bold' : 'text-sm font-medium'} text-slate-900 truncate`}>
          {value}
        </p>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import {
  ALL_ACTIVITIES,
  MAX_DAILY_POINTS,
  SALAH_STATUS,
  getActivityPoints,
  isSalahKey,
  normalizeSalahValue,
} from '@/lib/constants';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [campaign, setCampaign] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState({ year: 2026, month: 0 });

  useEffect(() => {
    async function load() {
      try {
        const [meRes, actRes] = await Promise.all([
          fetch('/api/auth/me'),
          fetch('/api/activities'),
        ]);

        if (meRes.status === 401 || actRes.status === 401) {
          router.push('/login');
          return;
        }

        const meData = await meRes.json();
        if (meData.user?.role === 'admin') {
          router.push('/admin');
          return;
        }

        const actData = await actRes.json();
        setUser(meData.user);
        setCampaign(actData.campaign);
        setHistory(actData.history || []);
        setSelectedDate(actData.today);

        if (actData.today) {
          const [y, m] = actData.today.split('-').map(Number);
          setCurrentMonth({ year: y, month: m - 1 });
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const logsByDate = useMemo(() => {
    const map = {};
    for (const item of history) {
      map[item.date] = item;
    }
    return map;
  }, [history]);

  const calendarCells = useMemo(() => {
    const { year, month } = currentMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      cells.push({ day, dateStr: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [currentMonth]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user) return null;

  const monthLabel = new Date(currentMonth.year, currentMonth.month, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const selectedLog = logsByDate[selectedDate] || null;
  const totalAccumulated = history.reduce((sum, item) => sum + (item.dailyPoints || 0), 0);

  function prevMonth() {
    setCurrentMonth(({ year, month }) =>
      month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 }
    );
  }

  function nextMonth() {
    setCurrentMonth(({ year, month }) =>
      month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 }
    );
  }

  return (
    <AppShell user={user} campaignTitle={campaign?.title}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-6 h-6 text-emerald-600" />
              Activity History
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Click any date to inspect your checklist and earned points
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-900">
            Total Accumulated:{' '}
            <span className="font-bold text-emerald-700">{totalAccumulated} pts</span>{' '}
            <span className="text-slate-700">({history.length} days logged)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Calendar View */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">{monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={prevMonth}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextMonth}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-xs font-semibold text-slate-800 mb-2">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-12 sm:h-14" />;
                }
                const log = logsByDate[cell.dateStr];
                const pts = log?.dailyPoints ?? null;
                const isSelected = selectedDate === cell.dateStr;
                const inCampaign =
                  campaign &&
                  cell.dateStr >= campaign.startDate &&
                  cell.dateStr <= campaign.endDate;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateStr)}
                    className={`h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 ring-2 ring-emerald-200 bg-emerald-50'
                        : log
                        ? 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                        : inCampaign
                        ? 'border-slate-200 bg-white hover:bg-slate-50'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xs font-semibold text-slate-900">{cell.day}</span>
                    {pts !== null ? (
                      <span className="text-[11px] font-bold text-emerald-700 mt-0.5">
                        {pts}/{MAX_DAILY_POINTS}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-600 mt-0.5">—</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Breakdown */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <p className="text-xs text-slate-500">Selected Date</p>
                <h3 className="text-lg font-bold text-slate-900">{selectedDate}</h3>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Daily Points</p>
                <p className="text-lg font-bold text-emerald-600">
                  {selectedLog ? selectedLog.dailyPoints : 0} / {MAX_DAILY_POINTS}
                </p>
              </div>
            </div>

            {!selectedLog ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No activity record submitted for this date.
              </div>
            ) : (
              <div className="space-y-2">
                {ALL_ACTIVITIES.map((act) => {
                  const rawValue = selectedLog.activities?.[act.key];
                  const pts = getActivityPoints(act.key, rawValue);
                  const done = pts > 0;
                  const salahMode = isSalahKey(act.key)
                    ? normalizeSalahValue(rawValue)
                    : null;
                  return (
                    <div
                      key={act.key}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-50 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" strokeWidth={2.35} />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-600" strokeWidth={2.25} />
                        )}
                        <span className={done ? 'text-slate-900 font-medium' : 'text-slate-700'}>
                          {act.label}
                          {salahMode === SALAH_STATUS.JAMAAT && (
                            <span className="ml-1.5 text-[11px] font-semibold text-emerald-700">
                              (Jamaat)
                            </span>
                          )}
                          {salahMode === SALAH_STATUS.ALONE && (
                            <span className="ml-1.5 text-[11px] font-medium text-sky-700">
                              (Alone)
                            </span>
                          )}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          done ? 'text-emerald-700' : 'text-slate-800'
                        }`}
                      >
                        {pts} {pts === 1 ? 'pt' : 'pts'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

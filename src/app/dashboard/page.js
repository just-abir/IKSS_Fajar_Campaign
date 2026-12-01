"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Trophy,
  Flame,
  Calendar,
  AlertCircle,
  Loader2,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import PrayerTimeBar from "@/components/PrayerTimeBar";
import {
  SALAH_ACTIVITIES,
  OTHER_ACTIVITIES,
  MAX_DAILY_POINTS,
  SALAH_STATUS,
  calculateDailyPoints,
  getActivityPoints,
  normalizeSalahValue,
} from "@/lib/constants";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [activities, setActivities] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [meRes, actRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/activities"),
        ]);

        if (meRes.status === 401 || actRes.status === 401) {
          router.push("/login");
          return;
        }

        const meData = await meRes.json();
        if (meData.user?.role === "admin") {
          router.push("/admin");
          return;
        }

        const actData = await actRes.json();
        setUser(meData.user);
        setData(actData);
        setActivities(actData.todayActivities || {});
      } catch {
        setError("Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  async function updateActivity(key, nextValue) {
    if (!data?.status?.canUpdate || saving) return;

    const previous = { ...activities };
    const updated = { ...activities, [key]: nextValue };
    setActivities(updated);
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/activities", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: data.today,
          activities: updated,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        setActivities(previous);
        setError(result.error || "Could not save activity.");
        return;
      }
      setData((prev) => ({
        ...prev,
        todayActivities: result.activities,
        todayPoints: result.dailyPoints,
        totalPoints: result.totalPoints,
        rank: result.rank,
      }));
    } catch {
      setActivities(previous);
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  function handleSalahSelect(key, targetStatus) {
    const current = normalizeSalahValue(activities[key]);
    const nextValue =
      current === targetStatus ? SALAH_STATUS.NONE : targetStatus;
    updateActivity(key, nextValue);
  }

  function handleOtherToggle(key) {
    updateActivity(key, !activities[key]);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user || !data) return null;

  const { campaign, status, today, todayPoints, totalPoints, rank } = data;
  const computedTodayPoints = calculateDailyPoints(activities);
  const currentTodayPts = computedTodayPoints ?? todayPoints;
  const todayRemaining = Math.max(0, MAX_DAILY_POINTS - currentTodayPts);
  const todayPercent = Math.min(
    100,
    Math.round((currentTodayPts / MAX_DAILY_POINTS) * 100),
  );

  const totalDays = campaign.durationDays || 30;
  const maxCampaignPoints = Math.max(1, totalDays * MAX_DAILY_POINTS);
  const campaignRemainingPts = Math.max(0, maxCampaignPoints - totalPoints);
  const campaignPercent = Math.min(
    100,
    Math.round((totalPoints / maxCampaignPoints) * 100),
  );

  const formatDate = (isoDate, options) =>
    new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
      timeZone: "UTC",
      ...options,
    });

  const formattedToday = formatDate(today, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const formattedRange = `${formatDate(campaign.startDate, {
    month: "short",
    day: "numeric",
  })} – ${formatDate(campaign.endDate, {
    month: "short",
    day: "numeric",
  })}`;

  // Campaign day & reverse countdown calculation
  let countdownLabel = "";
  let dayLabel = "";
  let campaignDayPercent = 0;

  if (today < campaign.startDate) {
    const diff = Math.round(
      (new Date(`${campaign.startDate}T00:00:00Z`) -
        new Date(`${today}T00:00:00Z`)) /
        (1000 * 60 * 60 * 24),
    );
    countdownLabel = `Starts in ${diff} ${diff === 1 ? "day" : "days"}`;
    dayLabel = "Upcoming";
    campaignDayPercent = 0;
  } else if (today <= campaign.endDate) {
    const elapsedDays = Math.min(
      totalDays,
      Math.max(
        1,
        Math.round(
          (new Date(`${today}T00:00:00Z`) -
            new Date(`${campaign.startDate}T00:00:00Z`)) /
            (1000 * 60 * 60 * 24),
        ) + 1,
      ),
    );
    const diff = Math.round(
      (new Date(`${campaign.endDate}T00:00:00Z`) -
        new Date(`${today}T00:00:00Z`)) /
        (1000 * 60 * 60 * 24),
    );
    countdownLabel =
      diff === 0 ? "Final day!" : `${diff} ${diff === 1 ? "day" : "days"} left`;
    dayLabel = `Day ${elapsedDays} of ${totalDays}`;
    campaignDayPercent = Math.min(
      100,
      Math.round((elapsedDays / totalDays) * 100),
    );
  } else {
    countdownLabel = "Campaign ended";
    dayLabel = "Completed";
    campaignDayPercent = 100;
  }

  return (
    <AppShell user={user} campaignTitle={campaign?.title}>
      <div className="space-y-6">
        {/* Header & Campaign Hero Banner */}
        <div className="bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/60 rounded-2xl border border-emerald-200/80 p-5 sm:p-6 shadow-xs animate-fade-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-700">
                Assalamu Alaikum, {user.name}
              </p>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                Daily Checklist
              </h1>
              <p className="flex items-center gap-1.5 text-sm text-slate-600 mt-1.5">
                <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{formattedToday}</span>
              </p>
            </div>

            <div className="bg-white/85 rounded-xl border border-emerald-200/70 px-4 py-3 sm:min-w-[250px] space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-900">
                  {dayLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    status.canUpdate
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      status.canUpdate ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {status.statusLabel}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${campaignDayPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>{formattedRange}</span>
                <span className="font-medium text-slate-700">
                  {countdownLabel}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Alert when updates are disabled */}
        {!status.canUpdate && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900 text-sm">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p>{status.reason}</p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Live Clock & Salah Times */}
        <PrayerTimeBar />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: Today's Points (Emerald) */}
          <div
            className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-5 shadow-xs flex flex-col justify-between animate-slide-left transition-transform duration-200 hover:-translate-y-0.5"
            style={{ animationDelay: "100ms" }}
          >
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-emerald-800">
                  Today&apos;s Points
                </p>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold text-emerald-950 mt-2">
                {currentTodayPts}
                <span className="text-base font-normal text-emerald-700/70">
                  {" "}
                  / {MAX_DAILY_POINTS}
                </span>
              </p>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-emerald-800 mb-1.5">
                <span>{todayPercent}% complete</span>
                <span>{todayRemaining} pts remaining</span>
              </div>
              <div className="w-full h-2 rounded-full bg-emerald-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${todayPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Total Campaign Points (Sky Blue) */}
          <div
            className="bg-sky-50/70 rounded-2xl border border-sky-200 p-5 shadow-xs flex flex-col justify-between animate-fade-up transition-transform duration-200 hover:-translate-y-0.5"
            style={{ animationDelay: "160ms" }}
          >
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-sky-800">
                  Total Campaign Points
                </p>
                <Flame className="w-5 h-5 text-sky-600" />
              </div>
              <p className="text-3xl font-bold text-sky-950 mt-2">
                {totalPoints}
                <span className="text-base font-normal text-sky-700/70">
                  {" "}
                  / {maxCampaignPoints}
                </span>
              </p>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-sky-800 mb-1.5">
                <span>{campaignPercent}% earned</span>
                <span>{campaignRemainingPts} pts remaining</span>
              </div>
              <div className="w-full h-2 rounded-full bg-sky-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all duration-300"
                  style={{ width: `${campaignPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Leaderboard Rank (Amber) */}
          <div
            className="bg-amber-50/70 rounded-2xl border border-amber-200 p-5 shadow-xs flex flex-col justify-between animate-slide-right transition-transform duration-200 hover:-translate-y-0.5"
            style={{ animationDelay: "220ms" }}
          >
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-amber-800">
                  Leaderboard Rank
                </p>
                <Trophy className="w-5 h-5 text-amber-600" />
              </div>
              <p className="text-3xl font-bold text-amber-950 mt-2">
                {rank ? `#${rank}` : "—"}
              </p>
            </div>
            <p className="text-xs text-amber-800 mt-4">
              {rank === 1
                ? "Leading the campaign!"
                : rank
                  ? "Complete daily activities to climb higher"
                  : "Log your first activity to get ranked"}
            </p>
          </div>
        </div>

        {/* Checklist Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SalahGroup
            items={SALAH_ACTIVITIES}
            activities={activities}
            disabled={!status.canUpdate}
            onSelect={handleSalahSelect}
          />

          <ActivityGroup
            title="Other Activities"
            subtitle="1 point per activity completed today"
            items={OTHER_ACTIVITIES}
            activities={activities}
            disabled={!status.canUpdate}
            onToggle={handleOtherToggle}
          />
        </div>

        <p className="text-xs font-medium text-slate-900 text-center">
          {saving
            ? "Saving changes..."
            : "You can update today’s checklist anytime during the day. Previous days remain locked."}
        </p>
      </div>
    </AppShell>
  );
}

function SalahGroup({ items, activities, disabled, onSelect }) {
  const maxPoints = items.length * 2;
  const earnedPoints = items.reduce(
    (sum, item) => sum + getActivityPoints(item.key, activities[item.key]),
    0,
  );

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs animate-slide-left"
      style={{ animationDelay: "260ms" }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Daily Salah (5 Times Prayer)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            2 points with Jamaat • 1 point without Jamaat
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
          {earnedPoints} / {maxPoints} pts
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const mode = normalizeSalahValue(activities[item.key]);
          const isJamaat = mode === SALAH_STATUS.JAMAAT;
          const isAlone = mode === SALAH_STATUS.ALONE;
          const completed = isJamaat || isAlone;

          return (
            <div
              key={item.key}
              className={`flex flex-wrap items-center justify-between gap-2.5 p-3.5 rounded-xl border transition-all ${
                completed
                  ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                  : "bg-slate-50/70 border-slate-200 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {completed ? (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-600 shrink-0"
                    strokeWidth={2.35}
                  />
                ) : (
                  <Circle
                    className="w-5 h-5 text-slate-500 shrink-0"
                    strokeWidth={2.25}
                  />
                )}
                <span className="font-medium text-sm">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(item.key, SALAH_STATUS.ALONE)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    disabled
                      ? "opacity-65 cursor-not-allowed"
                      : "cursor-pointer"
                  } ${
                    isAlone
                      ? "bg-sky-600 border-sky-600 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Without Jamaat (+1)
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(item.key, SALAH_STATUS.JAMAAT)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    disabled
                      ? "opacity-65 cursor-not-allowed"
                      : "cursor-pointer"
                  } ${
                    isJamaat
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200"
                  }`}
                >
                  With Jamaat (+2)
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivityGroup({
  title,
  subtitle,
  items,
  activities,
  disabled,
  onToggle,
}) {
  const earnedPoints = items.reduce(
    (sum, item) => sum + getActivityPoints(item.key, activities[item.key]),
    0,
  );

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs animate-slide-right"
      style={{ animationDelay: "300ms" }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
          {earnedPoints} / {items.length} pts
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const completed = Boolean(activities[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              disabled={disabled}
              onClick={() => onToggle(item.key)}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                disabled ? "opacity-65 cursor-not-allowed" : "cursor-pointer"
              } ${
                completed
                  ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
                  : "bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100/70"
              }`}
            >
              <div className="flex items-center gap-3">
                {completed ? (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-600 shrink-0"
                    strokeWidth={2.35}
                  />
                ) : (
                  <Circle
                    className="w-5 h-5 text-slate-600 shrink-0"
                    strokeWidth={2.25}
                  />
                )}
                <span className="font-medium text-sm">{item.label}</span>
              </div>

              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ml-2 ${
                  completed
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {completed ? "+1 pt" : "0 pt"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

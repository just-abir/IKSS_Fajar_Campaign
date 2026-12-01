"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  BarChart3,
  Flame,
  CalendarCog,
  Search,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import {
  ALL_ACTIVITIES,
  MAX_DAILY_POINTS,
  getActivityPoints,
} from '@/lib/constants';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [overview, setOverview] = useState(null);
  const [query, setQuery] = useState("");

  // Campaign form state
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [campaignMessage, setCampaignMessage] = useState("");
  const [campaignError, setCampaignError] = useState("");

  // Participant detail modal
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [loadingParticipant, setLoadingParticipant] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const [meRes, ovRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/admin/overview"),
      ]);

      if (meRes.status === 401 || ovRes.status === 401) {
        router.push("/login");
        return;
      }

      const meData = await meRes.json();
      if (meData.user?.role !== "admin") {
        router.push("/dashboard");
        return;
      }

      const ovData = await ovRes.json();
      setUser(meData.user);
      setOverview(ovData);
      setTitle(ovData.campaign.title);
      setStartDate(ovData.campaign.startDate);
      setEndDate(ovData.campaign.endDate);
      setIsActive(ovData.campaign.isActive);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleSaveCampaign(e) {
    e.preventDefault();
    setCampaignError("");
    setCampaignMessage("");
    setSavingCampaign(true);

    try {
      const res = await fetch("/api/admin/campaign", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, startDate, endDate, isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCampaignError(data.error || "Failed to update campaign.");
        return;
      }
      setOverview((prev) => ({
        ...prev,
        campaign: data.campaign,
        status: data.status,
      }));
      setCampaignMessage("Campaign settings updated successfully.");
    } catch {
      setCampaignError("Network error while saving campaign settings.");
    } finally {
      setSavingCampaign(false);
    }
  }

  async function handleInspectParticipant(id) {
    setLoadingParticipant(true);
    setSelectedParticipant({ loading: true });
    try {
      const res = await fetch(`/api/admin/participants/${id}`);
      const data = await res.json();
      if (res.ok) {
        setSelectedParticipant(data);
      } else {
        setSelectedParticipant(null);
      }
    } finally {
      setLoadingParticipant(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user || !overview) return null;

  const { campaign, status, stats, participants } = overview;
  const searchLower = query.trim().toLowerCase();
  const filteredParticipants = participants.filter(
    (p) =>
      p.name.toLowerCase().includes(searchLower) ||
      p.email.toLowerCase().includes(searchLower) ||
      (p.studentId || "").toLowerCase().includes(searchLower) ||
      (p.department || "").toLowerCase().includes(searchLower),
  );

  return (
    <AppShell user={user} campaignTitle={campaign?.title}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage campaign dates, monitor statistics, and inspect participant
              progress
            </p>
          </div>
          <span
            className={`inline-flex items-center self-start px-3 py-1 rounded-full text-xs font-semibold ${
              status.canUpdate
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {status.statusLabel} • {campaign.durationDays} days
          </span>
        </div>

        {/* Overall Campaign Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Participants"
            value={stats.totalParticipants}
            icon={<Users className="w-5 h-5 text-emerald-600" />}
          />
          <StatCard
            label="Daily Logs Submitted"
            value={stats.totalLogs}
            icon={<BarChart3 className="w-5 h-5 text-sky-600" />}
          />
          <StatCard
            label="Total Points Earned"
            value={stats.totalPointsEarned}
            icon={<Flame className="w-5 h-5 text-orange-500" />}
          />
          <StatCard
            label="Avg Points / User"
            value={stats.averagePoints}
            icon={<BarChart3 className="w-5 h-5 text-amber-500" />}
          />
        </div>

        {/* Campaign Management */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <CalendarCog className="w-5 h-5 text-emerald-600" />
              Campaign Management
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              <Lock className="w-3.5 h-3.5" />
              {ALL_ACTIVITIES.length} predefined activities are fixed
            </span>
          </div>

          {campaignError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {campaignError}
            </div>
          )}
          {campaignMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
              {campaignMessage}
            </div>
          )}

          <form
            onSubmit={handleSaveCampaign}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Campaign Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                End Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                Campaign Active
              </label>

              <button
                type="submit"
                disabled={savingCampaign}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {savingCampaign ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>

        {/* All Participants & Leaderboard */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                All Participants ({participants.length})
              </h2>
              <p className="text-xs text-slate-500">
                Ranked by total points • Click View Activity to inspect daily
                logs
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-slate-700 absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={2.25}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email, ID, dept..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-5 w-20">Rank</th>
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-5">Email</th>
                  <th className="py-3 px-5 hidden md:table-cell">
                    ID &amp; Dept
                  </th>
                  <th className="py-3 px-5 text-right">Points</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredParticipants.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-600"
                    >
                      No participants found.
                    </td>
                  </tr>
                ) : (
                  filteredParticipants.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-semibold text-slate-800">
                        #{p.rank}
                      </td>
                      <td className="py-3.5 px-5 font-medium text-slate-900">
                        {p.name}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{p.email}</td>
                      <td className="py-3.5 px-5 text-slate-600 hidden md:table-cell">
                        {p.studentId || p.department
                          ? [p.studentId, p.department]
                              .filter(Boolean)
                              .join(" • ")
                          : "—"}
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold text-slate-900">
                        {p.totalPoints}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleInspectParticipant(p.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-700 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" strokeWidth={2.25} />
                          View Profile
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Participant Activity Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl border border-slate-200">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {loadingParticipant
                    ? "Loading..."
                    : selectedParticipant.participant?.name}
                </h3>
                {!loadingParticipant && selectedParticipant.participant && (
                  <div className="text-xs text-slate-500 mt-0.5 space-y-0.5">
                    <p>
                      {selectedParticipant.participant.email} • Rank #
                      {selectedParticipant.participant.rank ?? "—"} •{" "}
                      {selectedParticipant.participant.totalPoints} total points
                    </p>
                    {(selectedParticipant.participant.studentId ||
                      selectedParticipant.participant.department ||
                      selectedParticipant.participant.phone ||
                      selectedParticipant.participant.residence) && (
                      <p className="text-slate-600">
                        {[
                          selectedParticipant.participant.studentId &&
                            `ID: ${selectedParticipant.participant.studentId}`,
                          selectedParticipant.participant.department,
                          selectedParticipant.participant.phone,
                          selectedParticipant.participant.residence,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => setSelectedParticipant(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              {loadingParticipant ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                </div>
              ) : (
                <>
                  {/* Participant Profile Information */}
                  {selectedParticipant.participant && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3">
                        Participant Profile Information
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                          <span className="text-slate-600 block">
                            Phone Number
                          </span>
                          <span className="font-semibold text-slate-900">
                            {selectedParticipant.participant.phone ||
                              "Not provided"}
                          </span>
                        </div>
                        <div className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                          <span className="text-slate-600 block">
                            Student ID
                          </span>
                          <span className="font-semibold text-slate-900">
                            {selectedParticipant.participant.studentId ||
                              "Not provided"}
                          </span>
                        </div>
                        <div className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                          <span className="text-slate-600 block">
                            Department
                          </span>
                          <span className="font-semibold text-slate-900">
                            {selectedParticipant.participant.department ||
                              "Not provided"}
                          </span>
                        </div>
                        <div className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                          <span className="text-slate-600 block">
                            Place Where You Live
                          </span>
                          <span className="font-semibold text-slate-900">
                            {selectedParticipant.participant.residence ||
                              "Not provided"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Daily Activity History */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3">
                      Daily Activity History
                    </h4>
                    {selectedParticipant.history?.length === 0 ? (
                      <p className="py-8 text-center text-sm text-slate-600">
                        This participant has not logged any activities yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedParticipant.history?.map((log) => (
                          <div
                            key={log.id}
                            className="rounded-xl border border-slate-200 p-4 bg-slate-50/60"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-semibold text-sm text-slate-900">
                                {log.date}
                              </span>
                              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                                {log.dailyPoints} / {MAX_DAILY_POINTS} pts
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {ALL_ACTIVITIES.map((act) => {
                                const pts = getActivityPoints(act.key, log.activities?.[act.key]);
                                const done = pts > 0;
                                return (
                                  <div
                                    key={act.key}
                                    className={`flex items-center justify-between gap-1.5 text-xs px-2.5 py-1.5 rounded-lg ${
                                      done
                                        ? "bg-emerald-50 text-emerald-800 font-medium"
                                        : "bg-white text-slate-700"
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      {done ? (
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={2.35} />
                                      ) : (
                                        <XCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" strokeWidth={2.25} />
                                      )}
                                      <span className="truncate">{act.label.split(' ')[0]}</span>
                                    </div>
                                    {done && (
                                      <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                                        +{pts}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {icon}
      </div>
      <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
    </div>
  );
}

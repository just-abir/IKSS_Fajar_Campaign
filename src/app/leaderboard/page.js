'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, Search, Loader2, Medal, Download } from 'lucide-react';
import AppShell from '@/components/AppShell';

const RANK_TIERS = [
  {
    key: 'rank1',
    label: '#1 Gold',
    dot: 'bg-amber-500',
    legend: 'bg-amber-100 border-amber-300 text-amber-950',
    row: 'bg-amber-100/80 hover:bg-amber-100',
    badge: 'bg-amber-200/90 text-amber-950',
    medal: 'text-amber-500',
    match: (r) => r === 1,
  },
  {
    key: 'rank2',
    label: '#2 Silver',
    dot: 'bg-slate-400',
    legend: 'bg-slate-100 border-slate-300 text-slate-900',
    row: 'bg-slate-100/85 hover:bg-slate-200/70',
    badge: 'bg-slate-200 text-slate-800',
    medal: 'text-slate-500',
    match: (r) => r === 2,
  },
  {
    key: 'rank3',
    label: '#3 Bronze',
    dot: 'bg-orange-500',
    legend: 'bg-orange-50 border-orange-300 text-orange-950',
    row: 'bg-orange-50/90 hover:bg-orange-100/75',
    badge: 'bg-orange-200/80 text-orange-950',
    medal: 'text-orange-600',
    match: (r) => r === 3,
  },
  {
    key: 'rank4_7',
    label: 'Rank 4–7',
    dot: 'bg-emerald-500',
    legend: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    row: 'bg-emerald-50/75 hover:bg-emerald-100/60',
    badge: 'bg-emerald-100 text-emerald-800',
    medal: '',
    match: (r) => r >= 4 && r <= 7,
  },
  {
    key: 'rank8_15',
    label: 'Rank 8–15',
    dot: 'bg-sky-500',
    legend: 'bg-sky-50 border-sky-200 text-sky-900',
    row: 'bg-sky-50/75 hover:bg-sky-100/60',
    badge: 'bg-sky-100 text-sky-800',
    medal: '',
    match: (r) => r >= 8 && r <= 15,
  },
  {
    key: 'other',
    label: '16+',
    dot: 'bg-slate-300',
    legend: 'bg-white border-slate-200 text-slate-700',
    row: 'bg-white hover:bg-slate-50',
    badge: 'bg-slate-100 text-slate-700',
    medal: '',
    match: () => true,
  },
];

function getRankTier(rank) {
  return RANK_TIERS.find((tier) => tier.match(rank)) || RANK_TIERS[RANK_TIERS.length - 1];
}

export default function LeaderboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentUserEntry, setCurrentUserEntry] = useState(null);
  const [campaign, setCampaign] = useState(null);
  const [query, setQuery] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [meRes, lbRes] = await Promise.all([
          fetch('/api/auth/me'),
          fetch('/api/leaderboard'),
        ]);

        if (meRes.status === 401 || lbRes.status === 401) {
          router.push('/login');
          return;
        }

        const meData = await meRes.json();
        const lbData = await lbRes.json();
        setUser(meData.user);
        setLeaderboard(lbData.leaderboard || []);
        setCurrentUserEntry(lbData.currentUserEntry || null);
        setCampaign(lbData.campaign || null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user) return null;

  const filtered = leaderboard.filter((entry) =>
    entry.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  async function handleDownloadPdf() {
    if (downloadingPdf || leaderboard.length === 0) return;
    setDownloadingPdf(true);
    try {
      const { jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF();
      const title = campaign?.title
        ? `${campaign.title} — Global Leaderboard`
        : 'Global Leaderboard';

      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text(title, 14, 18);

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Generated: ${new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })} • Total Participants: ${leaderboard.length}`,
        14,
        25
      );

      autoTable(doc, {
        startY: 31,
        head: [['Rank', 'Participant', 'Total Points']],
        body: leaderboard.map((entry) => [
          `#${entry.rank}`,
          entry.name,
          String(entry.totalPoints),
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [16, 185, 129],
          textColor: 255,
          fontStyle: 'bold',
        },
        styles: {
          fontSize: 10,
          cellPadding: 3.5,
        },
        columnStyles: {
          0: { cellWidth: 24, halign: 'center' },
          2: { cellWidth: 34, halign: 'right', fontStyle: 'bold' },
        },
      });

      doc.save('global-leaderboard.pdf');
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <AppShell user={user} campaignTitle={campaign?.title}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-fade-up">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-500" strokeWidth={2.35} />
              Global Leaderboard
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {leaderboard.length} registered participants • Equal points share the same rank
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-slate-700 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={2.25} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search participant..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf || leaderboard.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer shrink-0"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" strokeWidth={2.25} />
              )}
              <span>{downloadingPdf ? 'Generating...' : 'Download PDF'}</span>
            </button>
          </div>
        </div>

        {/* Highlight current user's standing */}
        {currentUserEntry && (
          <div
            className="bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-800 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm animate-slide-left"
            style={{ animationDelay: '70ms' }}
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">
                Your Current Position
              </p>
              <p className="text-xl font-bold mt-1">{currentUserEntry.name}</p>
            </div>
            <div className="flex items-center gap-6 sm:text-right">
              <div>
                <p className="text-xs text-indigo-200">Rank</p>
                <p className="text-2xl font-bold">#{currentUserEntry.rank}</p>
              </div>
              <div>
                <p className="text-xs text-indigo-200">Total Points</p>
                <p className="text-2xl font-bold">{currentUserEntry.totalPoints}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tier Legend */}
        <div
          className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700 animate-fade-up"
          style={{ animationDelay: '120ms' }}
        >
          {RANK_TIERS.map((tier) => (
            <span
              key={tier.key}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${tier.legend}`}
            >
              <span className={`w-2 h-2 rounded-full ${tier.dot}`} />
              {tier.label}
            </span>
          ))}
        </div>

        {/* Leaderboard Table */}
        <div
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-fade-up"
          style={{ animationDelay: '170ms' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/80 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  <th className="py-3.5 px-5 w-28">Rank</th>
                  <th className="py-3.5 px-5">Participant</th>
                  <th className="py-3.5 px-5 text-right">Total Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-10 text-center text-slate-600">
                      No participants found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => {
                    const isMe = entry.id === user.id;
                    const tier = getRankTier(entry.rank);

                    return (
                      <tr
                        key={entry.id}
                        className={`transition-colors ${tier.row} ${
                          isMe ? 'border-l-4 border-l-indigo-600 font-semibold' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${tier.badge}`}
                          >
                            {entry.rank <= 3 && (
                              <Medal
                                strokeWidth={2.35}
                                className={`w-3.5 h-3.5 ${tier.medal}`}
                              />
                            )}
                            #{entry.rank}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-900">
                          {entry.name}
                          {isMe && (
                            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-indigo-600 text-white font-semibold">
                              You
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right font-bold text-slate-900">
                          {entry.totalPoints}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

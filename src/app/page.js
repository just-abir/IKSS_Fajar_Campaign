import { Suspense } from 'react';
import { connection } from 'next/server';
import Image from 'next/image';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  Trophy,
  BookOpen,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getCampaignStatus, getOrCreateCampaign, getTodayDateString } from '@/lib/campaign';
import { SALAH_ACTIVITIES, OTHER_ACTIVITIES } from '@/lib/constants';
import ScrollReveal from '@/components/ScrollReveal';

async function LandingContent() {
  await connection();
  const [user, campaign] = await Promise.all([
    getCurrentUser(),
    getOrCreateCampaign(),
  ]);
  const status = getCampaignStatus(campaign, getTodayDateString());
  const dashboardHref = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo.jpg"
              alt="JUST Islamic Knowledge Seekers Society Logo"
              width={40}
              height={40}
              className="rounded-xl object-cover border border-slate-200"
              priority
            />
            <div>
              <p className="font-bold text-slate-900 leading-tight text-sm sm:text-base">
                {campaign.title}
              </p>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                JUST Islamic Knowledge Seekers Society (IKSS)
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors shadow-xs"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0">
          <Image
            src="/images/campus-wide.png"
            alt="Jashore University of Science and Technology Campus"
            fill
            priority
            quality={80}
            sizes="100vw"
            className="object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/70 to-slate-900/50" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{status.statusLabel}</span>
              <span className="text-emerald-300/60">•</span>
              <span>{campaign.durationDays}-Day Campus Challenge</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-balance leading-tight">
              Build Consistency in Fajr &amp; Daily Worship Together
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-prose">
              Join students across Jashore University of Science and Technology (JUST) in
              our {campaign.durationDays}-day spiritual habit campaign. Track your 5 daily
              Salah (with or without Jamaat), Quran recitation, and Hadith reading every day.
            </p>

            {/* Campaign Dates Pill */}
            <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 text-sm">
              <Calendar className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                <span className="text-slate-300">Start:</span>{' '}
                <strong className="text-white">{campaign.startDate}</strong>
              </span>
              <span className="text-white/30">|</span>
              <span>
                <span className="text-slate-300">End:</span>{' '}
                <strong className="text-white">{campaign.endDate}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm sm:text-base transition-colors shadow-sm"
                >
                  Open My Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm sm:text-base transition-colors shadow-sm"
                  >
                    Join Campaign Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm sm:text-base transition-colors"
                  >
                    Participant Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Objectives Section */}
      <section className="max-w-6xl mx-auto px-4 py-14 sm:py-16 w-full overflow-x-hidden">
        <ScrollReveal direction="up">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Campaign Objectives
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              Simple daily accountability designed to strengthen our campus community
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollReveal direction="left" delay={0}>
            <ObjectiveCard
              icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />}
              title="Daily Salah Habit"
              description="Stay consistent with all 5 daily prayers—especially Fajr in Jamaat—by logging your checklist every day."
            />
          </ScrollReveal>
          <ScrollReveal direction="up" delay={120}>
            <ObjectiveCard
              icon={<BookOpen className="w-6 h-6 text-emerald-600" />}
              title="Quran & Hadith"
              description="Pair your daily prayers with consistent daily Quran recitation and Hadith reading."
            />
          </ScrollReveal>
          <ScrollReveal direction="right" delay={240}>
            <ObjectiveCard
              icon={<Trophy className="w-6 h-6 text-emerald-600" />}
              title="Healthy Competition"
              description="Earn 2 points for Salah with Jamaat, 1 point alone, and 1 point for Quran/Hadith on the live leaderboard."
            />
          </ScrollReveal>
        </div>
      </section>

      {/* Campus & Daily Activities Section */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-16 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <ScrollReveal direction="left" delay={80}>
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
              <Image
                src="/images/just-campus.jpg"
                alt="Aerial view of JUST Campus"
                fill
                quality={85}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={160}>
            <div className="space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                7 Daily Activities • Up to 12 Points/Day
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1.5 leading-relaxed">
                Daily Salah earns <strong className="text-slate-800">2 points with Jamaat</strong>{' '}
                (or <strong className="text-slate-800">1 point without Jamaat</strong>), and each
                other activity earns <strong className="text-slate-800">1 point</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2.5">
                  Daily Salah ({SALAH_ACTIVITIES.length})
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {SALAH_ACTIVITIES.map((a) => (
                    <li key={a.key} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{a.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-2.5">
                  Other Activities ({OTHER_ACTIVITIES.length})
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {OTHER_ACTIVITIES.map((a) => (
                    <li key={a.key} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{a.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Rules & Guidelines */}
      <section className="max-w-6xl mx-auto px-4 py-14 sm:py-16 w-full">
        <ScrollReveal direction="up" delay={100}>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5 mb-5">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Campaign Rules &amp; Guidelines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 leading-relaxed">
            <RuleItem number="1" text="Daily Salah earns 2 points with Jamaat or 1 point without Jamaat; other activities earn 1 point (maximum 12 points per day)." />
            <RuleItem number="2" text="You can update or toggle today's checklist anytime during the day." />
            <RuleItem number="3" text="Previous days' records remain saved and cannot be edited retroactively." />
            <RuleItem number="4" text="Activities can only be logged while the campaign is active between start and end dates." />
            <RuleItem number="5" text="Leaderboard rankings update automatically; participants with equal points share the same rank." />
            <RuleItem number="6" text="Be honest and sincere—the goal is personal growth and pleasing Allah." />
          </div>
        </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.jpg"
              alt="JUST IKSS Logo"
              width={32}
              height={32}
              className="rounded-lg object-cover border border-slate-200"
            />
            <span>
              <strong className="text-slate-800">JUST IKSS</strong> • Jashore University of Science and Technology
            </span>
          </div>
          <p className="text-xs font-medium text-slate-800">
            {campaign.title} ({campaign.startDate} to {campaign.endDate})
          </p>
        </div>
      </footer>
    </div>
  );
}

function ObjectiveCard({ icon, title, description }) {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
}

function RuleItem({ number, text }) {
  return (
    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
        {number}
      </span>
      <p>{text}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading campaign...
        </div>
      }
    >
      <LandingContent />
    </Suspense>
  );
}

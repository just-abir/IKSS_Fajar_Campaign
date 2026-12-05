'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  CalendarCheck,
  Save,
  Play,
  Trophy,
} from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';

function MosqueIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3v2" />
      <path d="M10.5 4.5a1.5 1.5 0 0 1 3 0" />
      <path d="M7 13c0-3.2 2.2-5.5 5-6.5 2.8 1 5 3.3 5 6.5" />
      <path d="M4 21h16" />
      <path d="M5 21v-7h14v7" />
      <path d="M10 21v-3.5a2 2 0 0 1 4 0V21" />
      <path d="M3 21v-9l1.5-2 1.5 2v9" />
    </svg>
  );
}

function GrowthChartIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 20v-4" />
      <path d="M9 20v-7" />
      <path d="M14 20v-9" />
      <path d="M19 20V9" />
      <path d="M4 12l6-4 4 2 6-6" />
      <path d="M16 4h4v4" />
    </svg>
  );
}

const RULE_ROWS = [
  {
    delayLeft: 120,
    delayRight: 200,
    left: {
      number: 1,
      icon: MosqueIcon,
      text: 'Daily Salah earns 2 points with Jamaat or 1 point without Jamaat; other activities earn 1 point (maximum 12 points per day).',
    },
    right: {
      number: 2,
      icon: CalendarCheck,
      text: "You can update or toggle today's checklist anytime during the day.",
    },
  },
  {
    delayLeft: 260,
    delayRight: 340,
    left: {
      number: 3,
      icon: Save,
      text: "Previous days' records remain saved and cannot be edited retroactively.",
    },
    right: {
      number: 4,
      icon: Play,
      text: 'Activities can only be logged while the campaign is active between start and end dates.',
    },
  },
  {
    delayLeft: 400,
    delayRight: 480,
    left: {
      number: 5,
      icon: Trophy,
      text: 'Leaderboard rankings update automatically; participants with equal points share the same rank.',
    },
    right: {
      number: 6,
      icon: GrowthChartIcon,
      text: 'Be honest and sincere — the goal is personal growth and pleasing Allah.',
    },
  },
];

function RulePillCard({ number, icon: Icon, text }) {
  return (
    <div className="group bg-white rounded-[2rem] border border-emerald-100/90 px-5 py-4 sm:px-6 sm:py-4.5 shadow-[0_8px_24px_-8px_rgba(16,185,129,0.16)] flex items-center gap-3.5 sm:gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_-10px_rgba(16,185,129,0.28)] hover:border-emerald-200">
      <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
        {number}
      </span>
      <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-600 shrink-0 transition-transform duration-300 group-hover:scale-110" />
      <p className="text-xs sm:text-sm text-slate-700 leading-snug font-medium">
        {text}
      </p>
    </div>
  );
}

function TreeRowConnector({ isLast = false, visible = false, delay = 0 }) {
  return (
    <div
      className={`hidden md:block relative h-full w-full transition-all duration-700 ease-out motion-reduce:transition-none ${
        visible ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-75'
      }`}
      style={{ transitionDelay: `${delay}ms`, transformOrigin: 'top center' }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        {/* Central vertical stem */}
        <line
          x1="50"
          y1="0"
          x2="50"
          y2={isLast ? '28' : '100'}
          stroke="#34d399"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        {/* Left branch */}
        <path
          d={isLast ? 'M 50 28 C 50 48, 25 50, 2 50' : 'M 50 18 C 50 45, 25 50, 2 50'}
          fill="none"
          stroke="#34d399"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        {/* Right branch */}
        <path
          d={isLast ? 'M 50 28 C 50 48, 75 50, 98 50' : 'M 50 18 C 50 45, 75 50, 98 50'}
          fill="none"
          stroke="#34d399"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Perfect circular endpoint dots */}
      <span
        className={`w-2.5 h-2.5 rounded-full bg-emerald-500 absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 transition-transform duration-500 ${
          visible ? 'scale-100' : 'scale-0'
        }`}
        style={{ transitionDelay: `${delay + 120}ms` }}
      />
      <span
        className={`w-2.5 h-2.5 rounded-full bg-emerald-500 absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 transition-transform duration-500 ${
          visible ? 'scale-100' : 'scale-0'
        }`}
        style={{ transitionDelay: `${delay + 160}ms` }}
      />
    </div>
  );
}

export default function CampaignRulesSection({ campaignTitle = '30-Day Fajar Campaign' }) {
  const sectionRef = useRef(null);
  const [treeVisible, setTreeVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTreeVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      className="relative overflow-hidden rounded-3xl border border-emerald-100/90 bg-gradient-to-b from-emerald-50/75 via-white to-emerald-50/70 shadow-sm px-4 sm:px-8 lg:px-12 pt-10 sm:pt-12 pb-24 sm:pb-28"
    >
      {/* Subtle top-left & top-right mint glow */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-100/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-100/60 blur-3xl"
        aria-hidden="true"
      />

      {/* Header */}
      <ScrollReveal direction="up" delay={40} className="relative z-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center justify-center relative">
          {/* Decorative radiating ticks */}
          <span
            className="hidden sm:block w-5 h-0.5 bg-emerald-400/80 rounded-full -rotate-35 -translate-x-4 -translate-y-2"
            aria-hidden="true"
          />
          <div className="w-14 h-14 rounded-full bg-emerald-100/90 border border-emerald-200/70 flex items-center justify-center shadow-xs transition-transform duration-500 hover:scale-105">
            <ShieldCheck className="w-7 h-7 text-emerald-600" />
          </div>
          <span
            className="hidden sm:block w-5 h-0.5 bg-emerald-400/80 rounded-full rotate-35 translate-x-4 -translate-y-2"
            aria-hidden="true"
          />
        </div>

        <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">
          <span className="text-emerald-900">Campaign</span>{' '}
          <span className="text-slate-900">Rules &amp; Guidelines</span>
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-500">
          Please follow the rules below to participate in the {campaignTitle}.
        </p>
      </ScrollReveal>

      {/* Top stem & subtle outer arch (desktop) */}
      <div
        className={`hidden md:grid grid-cols-[1fr_84px_1fr] lg:grid-cols-[1fr_104px_1fr] relative z-10 mt-4 transition-all duration-700 ease-out motion-reduce:transition-none ${
          treeVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        <div />
        <div className="relative h-8 w-full" aria-hidden="true">
          <span
            className={`w-2.5 h-2.5 rounded-full bg-emerald-500 absolute left-1/2 top-0 -translate-x-1/2 transition-transform duration-500 ${
              treeVisible ? 'scale-100' : 'scale-0'
            }`}
          />
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible"
          >
            <line
              x1="50"
              y1="10"
              x2="50"
              y2="100"
              stroke="#34d399"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 50 22 Q -25 32 -95 92"
              fill="none"
              stroke="#6ee7b7"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 50 22 Q 125 32 195 92"
              fill="none"
              stroke="#6ee7b7"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div />
      </div>

      {/* 6 Rules Tree Grid with staggered left/right slide-in */}
      <div className="relative z-10 mt-6 md:mt-0 grid grid-cols-1 md:grid-cols-[1fr_84px_1fr] lg:grid-cols-[1fr_104px_1fr] gap-y-4 md:gap-y-0">
        {RULE_ROWS.map((row, idx) => (
          <div key={row.left.number} className="contents">
            <ScrollReveal direction="left" delay={row.delayLeft} className="md:py-2.5">
              <RulePillCard {...row.left} />
            </ScrollReveal>
            <TreeRowConnector
              isLast={idx === RULE_ROWS.length - 1}
              visible={treeVisible}
              delay={row.delayLeft}
            />
            <ScrollReveal direction="right" delay={row.delayRight} className="md:py-2.5">
              <RulePillCard {...row.right} />
            </ScrollReveal>
          </div>
        ))}
      </div>

      {/* Bottom Mosque Silhouette & Soft Mint Hills */}
      <div
        className={`pointer-events-none select-none absolute inset-x-0 bottom-0 overflow-hidden transition-all duration-1000 ease-out motion-reduce:transition-none ${
          treeVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 170"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-24 sm:h-28 md:h-32 object-cover"
          preserveAspectRatio="xMidYMax slice"
        >
          {/* Soft background wave */}
          <path
            d="M0 120 Q 260 75 560 115 T 1200 105 L 1200 170 L 0 170 Z"
            fill="#d1fae5"
            fillOpacity="0.6"
          />
          {/* Mosque silhouette */}
          <g fill="#a7f3d0" fillOpacity="0.85">
            {/* Central large dome */}
            <path d="M555 125 C555 82 582 58 600 48 C618 58 645 82 645 125 Z" />
            <rect x="598" y="34" width="4" height="16" rx="2" />
            {/* Side domes */}
            <path d="M500 128 C500 104 516 90 526 84 C536 90 552 104 552 128 Z" />
            <path d="M648 128 C648 104 664 90 674 84 C684 90 700 104 700 128 Z" />
            {/* Minarets */}
            <rect x="468" y="68" width="12" height="65" rx="2" />
            <path d="M466 68 L474 48 L482 68 Z" />
            <rect x="720" y="68" width="12" height="65" rx="2" />
            <path d="M718 68 L726 48 L734 68 Z" />
            {/* Outer small minarets */}
            <rect x="424" y="92" width="8" height="44" rx="1.5" />
            <path d="M422 92 L428 78 L434 92 Z" />
            <rect x="768" y="92" width="8" height="44" rx="1.5" />
            <path d="M766 92 L772 78 L778 92 Z" />
            {/* Mosque base */}
            <rect x="415" y="122" width="370" height="30" />
          </g>
          {/* Birds */}
          <path
            d="M360 72 Q366 66 372 72 Q378 66 384 72"
            stroke="#a7f3d0"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M815 62 Q821 56 827 62 Q833 56 839 62"
            stroke="#a7f3d0"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Foreground wave */}
          <path
            d="M0 138 Q 320 108 620 138 T 1200 130 L 1200 170 L 0 170 Z"
            fill="#a7f3d0"
            fillOpacity="0.45"
          />
        </svg>
      </div>
    </div>
  );
}

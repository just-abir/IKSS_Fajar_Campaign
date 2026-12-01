'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CheckSquare,
  Trophy,
  CalendarDays,
  User as UserIcon,
  ShieldCheck,
  LogOut,
} from 'lucide-react';

export default function AppShell({ user, campaignTitle = '30-Day Fajr Campaign', children }) {
  const pathname = usePathname();
  const router = useRouter();

  const isAdmin = user?.role === 'admin';

  const navItems = isAdmin
    ? [
        { href: '/admin', label: 'Admin', icon: ShieldCheck },
        { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
      ]
    : [
        { href: '/dashboard', label: 'Checklist', icon: CheckSquare },
        { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
        { href: '/history', label: 'History', icon: CalendarDays },
        { href: '/profile', label: 'Profile', icon: UserIcon },
      ];

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link
            href={isAdmin ? '/admin' : '/dashboard'}
            className="flex items-center gap-2.5 font-semibold text-slate-900"
          >
            <Image
              src="/images/logo.jpg"
              alt="JUST IKSS Logo"
              width={36}
              height={36}
              className="rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <span className="text-base sm:text-lg tracking-tight truncate max-w-[180px] sm:max-w-none">
              {campaignTitle}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={2.25} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-800 leading-tight">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium ${
                active ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-emerald-600' : ''}`} strokeWidth={2.25} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

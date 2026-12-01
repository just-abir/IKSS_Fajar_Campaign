"use client";

import { useEffect, useState } from 'react';
import { Clock, Compass, Ban } from 'lucide-react';
import { Coordinates, CalculationMethod, PrayerTimes, Madhab } from 'adhan';

const DEFAULT_LAT = Number(process.env.NEXT_PUBLIC_PRAYER_LAT || 23.8103);
const DEFAULT_LNG = Number(process.env.NEXT_PUBLIC_PRAYER_LNG || 90.4125);
const DEFAULT_CITY = process.env.NEXT_PUBLIC_PRAYER_CITY || "Dhaka";

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function formatTime(date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatCountdown(ms) {
  if (ms <= 0) return "now";
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `in ${hours}h ${minutes}m`;
  return `in ${minutes}m`;
}

export default function PrayerTimeBar() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const initTimeout = setTimeout(() => {
      setNow(new Date());
    }, 0);
    const interval = setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => {
      clearTimeout(initTimeout);
      clearInterval(interval);
    };
  }, []);

  if (!now) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs h-[118px] animate-pulse" />
    );
  }

  const coords = new Coordinates(DEFAULT_LAT, DEFAULT_LNG);
  const params = CalculationMethod.Karachi();
  params.madhab = Madhab.Hanafi;

  const prayerTimes = new PrayerTimes(coords, now, params);
  const list = [
    { key: "fajr", name: "Fajr", time: prayerTimes.fajr },
    { key: "dhuhr", name: "Dhuhr", time: prayerTimes.dhuhr },
    { key: "asr", name: "Asr", time: prayerTimes.asr },
    { key: "maghrib", name: "Maghrib", time: prayerTimes.maghrib },
    { key: "isha", name: "Isha", time: prayerTimes.isha },
  ];

  const nextPrayer = list.find((p) => p.time > now) || null;
  const countdownText = nextPrayer
    ? `${nextPrayer.name} ${formatCountdown(nextPrayer.time - now)}`
    : "All prayers for today completed";

  const forbiddenWindows = [
    {
      key: 'sunrise',
      name: 'Sunrise',
      start: prayerTimes.sunrise,
      end: addMinutes(prayerTimes.sunrise, 15),
    },
    {
      key: 'zawal',
      name: 'Zawal (Midday)',
      start: addMinutes(prayerTimes.dhuhr, -10),
      end: prayerTimes.dhuhr,
    },
    {
      key: 'sunset',
      name: 'Sunset',
      start: addMinutes(prayerTimes.maghrib, -15),
      end: prayerTimes.maghrib,
    },
  ];

  const activeForbidden = forbiddenWindows.find(
    (w) => now >= w.start && now <= w.end
  );

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3 animate-fade-up"
      style={{ animationDelay: '60ms' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <Clock className="w-4 h-4" strokeWidth={2.35} />
          </span>
          <div>
            <p className="text-base font-bold text-slate-900 leading-tight">
              {formatTime(now)}
            </p>
            <p className="text-xs text-slate-600 flex items-center gap-1">
              <Compass
                className="w-3.5 h-3.5 text-slate-700"
                strokeWidth={2.25}
              />
              {DEFAULT_CITY} Salah Times
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {activeForbidden && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 border border-rose-200 text-rose-800 text-xs font-semibold">
              <Ban className="w-3.5 h-3.5" />
              Forbidden: {activeForbidden.name}
            </div>
          )}
          <div className="inline-flex items-center px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold">
            Next: {countdownText}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-5 gap-2">
        {list.map((prayer) => {
          const isNext = nextPrayer?.key === prayer.key;
          return (
            <div
              key={prayer.key}
              className={`rounded-xl px-2 py-2 text-center border transition-colors ${
                isNext
                  ? "bg-sky-50 border-sky-300 text-sky-950 shadow-2xs"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              <p
                className={`text-[11px] font-medium ${isNext ? "text-sky-700 font-semibold" : "text-slate-600"}`}
              >
                {prayer.name}
              </p>
              <p className="text-xs sm:text-sm font-semibold mt-0.5">
                {formatTime(prayer.time)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Forbidden Prayer Times */}
      <div className="rounded-xl bg-rose-50/60 border border-rose-200/80 px-3 py-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 shrink-0">
            <Ban className="w-3.5 h-3.5 text-rose-600" />
            <span>Forbidden Times</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 flex-1 sm:max-w-2xl">
            {forbiddenWindows.map((w) => {
              const isActive = activeForbidden?.key === w.key;
              return (
                <div
                  key={w.key}
                  className={`flex items-center justify-between sm:justify-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] border ${
                    isActive
                      ? 'bg-rose-600 border-rose-600 text-white font-semibold'
                      : 'bg-white/90 border-rose-200/70 text-rose-900'
                  }`}
                >
                  <span className={isActive ? 'text-rose-100' : 'text-rose-700 font-medium'}>
                    {w.name}:
                  </span>
                  <span className="font-semibold whitespace-nowrap">
                    {formatTime(w.start)} – {formatTime(w.end)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

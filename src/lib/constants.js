export const SALAH_ACTIVITIES = [
  { key: 'fajr', label: 'Fajr', category: 'Daily Salah' },
  { key: 'dhuhr', label: 'Dhuhr', category: 'Daily Salah' },
  { key: 'asr', label: 'Asr', category: 'Daily Salah' },
  { key: 'maghrib', label: 'Maghrib', category: 'Daily Salah' },
  { key: 'isha', label: 'Isha', category: 'Daily Salah' },
];

export const OTHER_ACTIVITIES = [
  { key: 'quran', label: 'Quran Recitation', category: 'Other Activities' },
  { key: 'hadith', label: 'Hadith Reading', category: 'Other Activities' },
];

export const SALAH_KEYS = SALAH_ACTIVITIES.map((a) => a.key);

export const ALL_ACTIVITIES = [...SALAH_ACTIVITIES, ...OTHER_ACTIVITIES];

export const ACTIVITY_KEYS = ALL_ACTIVITIES.map((a) => a.key);

export const SALAH_STATUS = {
  NONE: 'none',
  ALONE: 'alone',
  JAMAAT: 'jamaat',
};

export const MAX_DAILY_POINTS = SALAH_ACTIVITIES.length * 2 + OTHER_ACTIVITIES.length; // 12 points

export function isSalahKey(key) {
  return SALAH_KEYS.includes(key);
}

export function normalizeSalahValue(value) {
  if (value === SALAH_STATUS.JAMAAT || value === 2) return SALAH_STATUS.JAMAAT;
  if (value === SALAH_STATUS.ALONE || value === true || value === 1) return SALAH_STATUS.ALONE;
  return SALAH_STATUS.NONE;
}

export function getActivityPoints(key, value) {
  if (isSalahKey(key)) {
    const status = normalizeSalahValue(value);
    if (status === SALAH_STATUS.JAMAAT) return 2;
    if (status === SALAH_STATUS.ALONE) return 1;
    return 0;
  }
  return value ? 1 : 0;
}

export function calculateDailyPoints(activities = {}) {
  return ACTIVITY_KEYS.reduce(
    (total, key) => total + getActivityPoints(key, activities[key]),
    0
  );
}

export const SESSION_COOKIE_NAME = 'fajr_session';

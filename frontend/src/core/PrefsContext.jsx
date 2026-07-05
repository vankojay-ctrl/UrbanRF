import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { storage } from '../helpers/storage.js';

const KEY = 'urbanrf.timezone';
const PrefsContext = createContext(null);

/** Daftar zona waktu (WIB/WITA/WIT + beberapa negara). Default: WIB (GMT+7). */
export const TIMEZONES = [
  { tz: 'Asia/Jakarta', label: 'WIB — Jakarta (GMT+7)' },
  { tz: 'Asia/Makassar', label: 'WITA — Makassar (GMT+8)' },
  { tz: 'Asia/Jayapura', label: 'WIT — Jayapura (GMT+9)' },
  { tz: 'Asia/Singapore', label: 'Singapura (GMT+8)' },
  { tz: 'Asia/Kuala_Lumpur', label: 'Malaysia (GMT+8)' },
  { tz: 'Asia/Bangkok', label: 'Thailand (GMT+7)' },
  { tz: 'Asia/Tokyo', label: 'Jepang (GMT+9)' },
  { tz: 'Asia/Dubai', label: 'Uni Emirat Arab (GMT+4)' },
  { tz: 'Europe/London', label: 'Inggris (GMT+0)' },
  { tz: 'America/New_York', label: 'New York (GMT-5)' },
  { tz: 'UTC', label: 'UTC (GMT+0)' },
];

/**
 * PrefsProvider — preferensi pengguna (zona waktu tampilan). Disimpan di localStorage.
 */
export function PrefsProvider({ children }) {
  const [timezone, setTz] = useState(() => storage.get(KEY) || 'Asia/Jakarta');

  const setTimezone = useCallback((tz) => {
    setTz(tz);
    storage.set(KEY, tz);
  }, []);

  const formatDateTime = useCallback(
    (value = new Date(), opts = { dateStyle: 'medium', timeStyle: 'short' }) => {
      try {
        const d = value instanceof Date ? value : new Date(value);
        return new Intl.DateTimeFormat('id-ID', { timeZone: timezone, ...opts }).format(d);
      } catch {
        return String(value);
      }
    },
    [timezone]
  );

  const value = useMemo(
    () => ({ timezone, setTimezone, timezones: TIMEZONES, formatDateTime }),
    [timezone, setTimezone, formatDateTime]
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs harus dipakai di dalam <PrefsProvider>');
  return ctx;
}

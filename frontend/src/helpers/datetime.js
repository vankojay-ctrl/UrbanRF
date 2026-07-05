import { storage } from './storage.js';

/**
 * Utilitas waktu yang sadar zona waktu terpilih (localStorage 'urbanrf.timezone').
 * Dipakai lintas modul (service & komponen) agar CRUD, audit log, dan notifikasi
 * konsisten dengan zona waktu pilihan pengguna (default WIB / GMT+7).
 */
const TZ_KEY = 'urbanrf.timezone';

export function currentTimezone() {
  return storage.get(TZ_KEY) || 'Asia/Jakarta';
}

/** Stempel waktu sekarang -> "YYYY-MM-DD HH:mm" dalam zona terpilih. */
export function stampNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: currentTimezone(),
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t)?.value || '00';
  return `${g('year')}-${g('month')}-${g('day')} ${g('hour')}:${g('minute')}`;
}

/**
 * Format nilai waktu untuk ditampilkan dalam zona terpilih.
 * - String ISO (mengandung 'T') dari backend dianggap UTC bila tak ada offset,
 *   lalu dikonversi ke zona terpilih.
 * - String "YYYY-MM-DD HH:mm" (sudah lokal/zona terpilih) ditampilkan apa adanya.
 */
export function formatStamp(value, opts = { dateStyle: 'medium', timeStyle: 'short' }) {
  if (!value) return '-';
  const s = String(value);
  if (!s.includes('T')) return s; // sudah dalam format lokal terpilih

  const hasTz = /[zZ]|[+-]\d\d:?\d\d$/.test(s);
  const d = new Date(hasTz ? s : `${s}Z`);
  try {
    return new Intl.DateTimeFormat('id-ID', { timeZone: currentTimezone(), ...opts }).format(d);
  } catch {
    return s;
  }
}

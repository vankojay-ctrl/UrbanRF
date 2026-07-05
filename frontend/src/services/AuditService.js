import { config } from '../config/config.js';
import { storage } from '../helpers/storage.js';
import { stampNow } from '../helpers/datetime.js';
import seed from '../assets/mock/activity_logs.json';

/**
 * AuditService — mencatat & menyediakan riwayat aktivitas.
 * Pada mode mock, log baru disimpan di localStorage dan digabung dengan seed JSON.
 * Saat backend aktif, method ini dapat diarahkan ke endpoint /activity-logs.
 */
const KEY = config.STORAGE_KEYS.AUDIT;

export const AuditService = {
  /** Catat aktivitas baru (stempel waktu mengikuti zona waktu terpilih). */
  log({ action, description, icon = 'bi-activity', user = 'Sistem', role = '-' }) {
    const list = storage.get(KEY, []);
    const entry = { id: Date.now(), user, role, action, description, icon, created_at: stampNow() };
    list.unshift(entry);
    storage.set(KEY, list.slice(0, 200)); // batasi agar tidak membengkak
    return entry;
  },

  /** Ambil seluruh log (log lokal terbaru + seed), opsional dibatasi. */
  async list({ limit } = {}) {
    const local = storage.get(KEY, []);
    const merged = [...local, ...seed].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    return limit ? merged.slice(0, limit) : merged;
  },

  async recent(limit = 8) {
    return this.list({ limit });
  },
};

export default AuditService;

import { config } from '../config/config.js';
import { storage } from '../helpers/storage.js';
import { createRepository } from '../repositories/createRepository.js';
import { AuditService } from './AuditService.js';
import users from '../assets/mock/users.json';

/**
 * AuthService — autentikasi mock berbasis users.json.
 * Session (user + token dummy) disimpan di localStorage.
 * Saat backend aktif: ganti login() menjadi POST /auth/login.
 */
const repo = createRepository('users', users, { searchable: ['name', 'username', 'email'] });
const SESSION = config.STORAGE_KEYS.SESSION;

export const AuthService = {
  async login({ username, password }) {
    // Mode REST: autentikasi ke backend FastAPI (POST /auth/login).
    if (!config.ENABLE_MOCK) {
      let res;
      try {
        res = await fetch(`${config.API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
      } catch {
        throw new Error('Tidak dapat terhubung ke server. Coba lagi.');
      }
      if (!res.ok) {
        let msg = 'Username atau password salah.';
        try {
          const err = await res.json();
          if (err?.detail) msg = err.detail;
        } catch {
          /* abaikan */
        }
        throw new Error(msg);
      }
      const data = await res.json(); // { token, user }
      const session = { user: data.user, token: data.token, issuedAt: Date.now() };
      storage.set(SESSION, session);
      return session;
    }

    // Mode mock: cek dari users.json di sisi klien.
    const { items } = await repo.list({ search: username });
    const user = items.find(
      (u) => (u.username === username || u.email === username) && u.password === password
    );
    if (!user) throw new Error('Username atau password salah.');
    if (user.active === false) throw new Error('Akun dinonaktifkan. Hubungi administrator.');

    const { password: _pw, ...safe } = user;
    const session = { user: safe, token: `mock.${btoa(user.username)}.${Date.now()}`, issuedAt: Date.now() };
    storage.set(SESSION, session);

    AuditService.log({
      action: 'login',
      description: 'Masuk ke sistem',
      icon: 'bi-box-arrow-in-right',
      user: safe.name,
      role: safe.role,
    });
    return session;
  },

  logout() {
    const s = this.getSession();
    if (s?.user) {
      AuditService.log({
        action: 'logout',
        description: 'Keluar dari sistem',
        icon: 'bi-box-arrow-right',
        user: s.user.name,
        role: s.user.role,
      });
    }
    storage.remove(SESSION);
  },

  getSession() {
    return storage.get(SESSION, null);
  },

  getCurrentUser() {
    return this.getSession()?.user ?? null;
  },

  isAuthenticated() {
    return !!this.getSession()?.token;
  },

  /** Perbarui profil user pada session (mis. setelah edit profil / ganti avatar). */
  updateProfile(patch) {
    const s = this.getSession();
    if (!s) return null;
    s.user = { ...s.user, ...patch };
    storage.set(SESSION, s);
    return s.user;
  },

  /** Daftar akun demo untuk ditampilkan di halaman login. */
  demoAccounts() {
    return [
      { role: 'Admin', username: 'admin', password: 'admin123' },
      { role: 'Peneliti', username: 'peneliti', password: 'peneliti123' },
    ];
  },
};

export default AuthService;

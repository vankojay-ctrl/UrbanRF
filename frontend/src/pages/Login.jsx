import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../core/AuthContext.jsx';
import { useToast } from '../core/ToastContext.jsx';
import { AuthService } from '../services/AuthService.js';
import ThemeSwitcher from '../components/ui/ThemeSwitcher.jsx';
import InstallButton from '../components/ui/InstallButton.jsx';
import { config } from '../config/config.js';

/**
 * Halaman Login — autentikasi mock (Admin / Peneliti) dengan role guard.
 * Panel kiri: branding; panel kanan: form.
 */
export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const from = location.state?.from?.pathname || '/dashboard';

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await login(form);
      toast(`Selamat datang, ${user.name}!`, { type: 'success', title: 'Login berhasil' });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      toast(err.message, { type: 'error', title: 'Login gagal' });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (acc) => setForm({ username: acc.username, password: acc.password });

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel branding */}
      <div className="relative hidden overflow-hidden bg-brand lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              'radial-gradient(600px 300px at 20% 10%, rgba(255,255,255,0.18), transparent 60%), radial-gradient(500px 260px at 90% 90%, rgba(0,0,0,0.25), transparent 55%)',
          }}
        />
        <div className="relative flex items-center gap-3 text-brand-contrast">
          <img src="/icons/logo.svg" alt="UrbanRF" className="h-11 w-11" />
          <div>
            <p className="font-display text-xl font-bold">{config.APP_NAME}</p>
            <p className="text-sm opacity-80">Random Forest Classifier</p>
          </div>
        </div>
        <div className="relative text-brand-contrast">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-balance">
            Sistem Klasifikasi Motif Urbanisasi Pemuda
          </h1>
          <p className="mt-4 max-w-md text-brand-contrast/85">
            Analisis dan klasifikasi motif urbanisasi pemuda menggunakan algoritma Random Forest —
            lengkap dengan dashboard, evaluasi model, dan laporan.
          </p>
          <div className="mt-8 flex gap-6">
            {[
              { n: '120+', l: 'Data Responden' },
              { n: '94.4%', l: 'Akurasi Model' },
              { n: '3', l: 'Kelas Klasifikasi' },
            ].map((s) => (
              <div key={s.l}>
                <p className="font-display text-2xl font-bold">{s.n}</p>
                <p className="text-sm opacity-80">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-brand-contrast/70">© {new Date().getFullYear()} UrbanRF</p>
      </div>

      {/* Panel form */}
      <div className="relative flex items-center justify-center p-6">
        <div className="absolute right-5 top-5 flex items-center gap-2">
          <InstallButton variant="outline" always label="Install App" className="!py-2" />
          <ThemeSwitcher />
        </div>

        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src="/icons/logo.svg" alt="UrbanRF" className="h-10 w-10" />
            <span className="font-display text-lg font-bold">{config.APP_NAME}</span>
          </div>

          <h2 className="font-display text-2xl font-bold">Masuk ke Akun</h2>
          <p className="mt-1 text-sm text-muted">Silakan login untuk mengakses dashboard.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="username">Username atau Email</label>
              <div className="relative">
                <i className="bi bi-person absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  id="username"
                  className="field pl-10"
                  placeholder="admin"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <i className="bi bi-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  id="password"
                  type={show ? 'text' : 'password'}
                  className="field px-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-content"
                  aria-label={show ? 'Sembunyikan' : 'Tampilkan'}
                >
                  <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-danger/10 px-3 py-2.5 text-sm text-danger">
                <i className="bi bi-exclamation-circle" /> {error}
              </div>
            )}

            <button type="submit" className="btn-brand w-full" disabled={loading}>
              {loading ? <i className="bi bi-arrow-repeat animate-spin" /> : <i className="bi bi-box-arrow-in-right" />}
              {loading ? 'Memproses…' : 'Masuk'}
            </button>
          </form>

          {/* Akun demo */}
          <div className="mt-6 rounded-xl border border-dashed border-border p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Akun Demo (klik untuk isi)</p>
            <div className="grid grid-cols-2 gap-2">
              {AuthService.demoAccounts().map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="btn-outline justify-start !py-2 text-left"
                >
                  <i className={`bi ${acc.role === 'Admin' ? 'bi-shield-lock' : 'bi-mortarboard'} text-brand`} />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold">{acc.role}</span>
                    <span className="block truncate text-[11px] text-muted">{acc.username} / {acc.password}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

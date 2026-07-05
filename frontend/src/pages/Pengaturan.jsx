import { useState } from 'react';
import { useAuth } from '../core/AuthContext.jsx';
import { useToast } from '../core/ToastContext.jsx';
import { ConfigurationService } from '../services/ConfigurationService.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import ThemeSwitcher from '../components/ui/ThemeSwitcher.jsx';
import { useTheme } from '../core/ThemeContext.jsx';
import { usePrefs } from '../core/PrefsContext.jsx';

const TABS = [
  { key: 'profile', label: 'Profil', icon: 'bi-person' },
  { key: 'theme', label: 'Tema', icon: 'bi-palette' },
  { key: 'timezone', label: 'Zona Waktu', icon: 'bi-clock' },
  { key: 'dataset', label: 'Dataset', icon: 'bi-database' },
  { key: 'model', label: 'Model', icon: 'bi-diagram-3' },
  { key: 'api', label: 'API', icon: 'bi-hdd-network' },
];

/**
 * Pengaturan — profil (+avatar), tema, konfigurasi dataset/model/API.
 */
export default function Pengaturan() {
  const [tab, setTab] = useState('profile');

  return (
    <>
      <PageHeader title="Pengaturan" subtitle="Kelola profil & konfigurasi aplikasi"
        breadcrumb={[{ label: 'Pengaturan' }]} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
        {/* Tab nav */}
        <Card bodyClass="space-y-1">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`nav-link w-full ${tab === t.key ? 'nav-link-active' : ''}`}>
              <i className={`bi ${t.icon} text-lg`} /> {t.label}
            </button>
          ))}
        </Card>

        <div>
          {tab === 'profile' && <ProfileTab />}
          {tab === 'theme' && <ThemeTab />}
          {tab === 'timezone' && <TimezoneTab />}
          {tab === 'dataset' && <ConfigTab section="dataset" />}
          {tab === 'model' && <ConfigTab section="model" />}
          {tab === 'api' && <ConfigTab section="api" />}
        </div>
      </div>
    </>
  );
}

function ProfileTab() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', avatar: user?.avatar || null });

  const save = () => {
    updateProfile(form);
    toast('Profil diperbarui.', { type: 'success' });
  };

  return (
    <Card title="Profil Pengguna" icon="bi-person-badge">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="flex flex-col items-center gap-2">
          <ImageUploader value={form.avatar} onChange={(res) => setForm({ ...form, avatar: res.url })}
            folder="avatars" label="Foto Profil" />
        </div>
        <div className="flex-1 space-y-4">
          <div>
            <label className="label">Nama Lengkap</label>
            <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Peran</label>
            <input className="field capitalize" value={user?.role || ''} disabled />
          </div>
          <button className="btn-brand" onClick={save}><i className="bi bi-check-lg" /> Simpan Perubahan</button>
        </div>
      </div>
    </Card>
  );
}

function ThemeTab() {
  const { theme, setTheme, themes, meta } = useTheme();
  const PREVIEW = {
    light: 'from-slate-100 to-white',
    dark: 'from-slate-900 to-slate-800',
    cyberpunk: 'from-[#05010f] to-[#160c3a]',
  };
  return (
    <Card title="Tema Tampilan" icon="bi-palette" subtitle="Ganti tema tanpa reload; tersimpan otomatis">
      <div className="mb-4"><ThemeSwitcher /></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {themes.map((t) => (
          <button key={t} onClick={() => setTheme(t)}
            className={`overflow-hidden rounded-2xl border-2 text-left transition ${theme === t ? 'border-brand shadow-soft' : 'border-border'}`}>
            <div className={`flex h-24 items-center justify-center bg-gradient-to-br ${PREVIEW[t]}`}>
              <i className={`bi ${meta[t].icon} text-2xl ${t === 'light' ? 'text-slate-700' : 'text-white'}`} />
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-sm font-semibold">{meta[t].label}</span>
              {theme === t && <i className="bi bi-check-circle-fill text-brand" />}
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}

function TimezoneTab() {
  const { timezone, setTimezone, timezones, formatDateTime } = usePrefs();
  const { toast } = useToast();

  return (
    <Card title="Zona Waktu" icon="bi-clock" subtitle="Pilih zona waktu untuk seluruh tampilan tanggal & jam">
      <div className="max-w-md space-y-4">
        <div>
          <label className="label">Zona Waktu / Negara</label>
          <select
            className="field"
            value={timezone}
            onChange={(e) => {
              setTimezone(e.target.value);
              toast('Zona waktu diperbarui.', { type: 'success' });
            }}
          >
            {timezones.map((t) => (
              <option key={t.tz} value={t.tz}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-muted">Waktu saat ini</p>
          <p className="font-display text-xl font-bold">
            {formatDateTime(new Date(), { dateStyle: 'full', timeStyle: 'medium' })}
          </p>
          <p className="mt-1 text-xs text-muted">Zona: {timezone}</p>
        </div>

        <p className="text-xs text-muted">
          <i className="bi bi-info-circle" /> Memengaruhi jam di navbar, waktu prediksi, dan riwayat aktivitas.
        </p>
      </div>
    </Card>
  );
}

const FIELD_META = {
  dataset: {
    title: 'Konfigurasi Dataset', icon: 'bi-database',
    fields: [
      { key: 'split_ratio', label: 'Rasio Training (%)', type: 'number' },
      { key: 'random_state', label: 'Random State', type: 'number' },
      { key: 'shuffle', label: 'Acak Data (Shuffle)', type: 'boolean' },
    ],
  },
  model: {
    title: 'Konfigurasi Model', icon: 'bi-diagram-3',
    fields: [
      { key: 'n_estimators', label: 'Jumlah Tree', type: 'number' },
      { key: 'max_depth', label: 'Max Depth', type: 'number' },
      { key: 'min_samples_split', label: 'Min Samples Split', type: 'number' },
      { key: 'criterion', label: 'Criterion', type: 'select', options: ['gini', 'entropy', 'log_loss'] },
      { key: 'bootstrap', label: 'Bootstrap', type: 'boolean' },
    ],
  },
  api: {
    title: 'Konfigurasi API', icon: 'bi-hdd-network',
    fields: [
      { key: 'base_url', label: 'Base URL API', type: 'text' },
      { key: 'use_mock', label: 'Gunakan Mock Data', type: 'boolean' },
      { key: 'timeout', label: 'Timeout (ms)', type: 'number' },
    ],
  },
};

function ConfigTab({ section }) {
  const { toast } = useToast();
  const meta = FIELD_META[section];
  const [values, setValues] = useState(() => ConfigurationService.get()[section]);

  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  const save = () => {
    ConfigurationService.save(section, values);
    toast(`Konfigurasi ${section} disimpan.`, { type: 'success' });
  };
  const reset = () => {
    const fresh = ConfigurationService.reset()[section];
    setValues(fresh);
    toast('Konfigurasi dikembalikan ke default.', { type: 'info' });
  };

  return (
    <Card title={meta.title} icon={meta.icon}
      action={<button className="btn-ghost !py-2 text-sm" onClick={reset}><i className="bi bi-arrow-counterclockwise" /> Reset</button>}>
      <div className="space-y-4">
        {meta.fields.map((f) => (
          <div key={f.key}>
            {f.type === 'boolean' ? (
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2.5">
                <span className="text-sm font-medium">{f.label}</span>
                <input type="checkbox" className="h-5 w-5 accent-brand" checked={!!values[f.key]}
                  onChange={(e) => set(f.key, e.target.checked)} />
              </label>
            ) : f.type === 'select' ? (
              <>
                <label className="label">{f.label}</label>
                <select className="field" value={values[f.key]} onChange={(e) => set(f.key, e.target.value)}>
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </>
            ) : (
              <>
                <label className="label">{f.label}</label>
                <input type={f.type} className="field" value={values[f.key]}
                  onChange={(e) => set(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)} />
              </>
            )}
          </div>
        ))}
        <button className="btn-brand" onClick={save}><i className="bi bi-check-lg" /> Simpan Konfigurasi</button>
      </div>
    </Card>
  );
}

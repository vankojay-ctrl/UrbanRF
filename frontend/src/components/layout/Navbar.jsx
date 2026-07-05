import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GlobalSearch from './GlobalSearch.jsx';
import Clock from './Clock.jsx';
import ThemeSwitcher from '../ui/ThemeSwitcher.jsx';
import InstallButton from '../ui/InstallButton.jsx';
import { useAuth } from '../../core/AuthContext.jsx';
import { AuditService } from '../../services/AuditService.js';
import { formatStamp } from '../../helpers/datetime.js';

/**
 * Navbar — header atas: toggle sidebar, pencarian global, tema,
 * notifikasi (riwayat aktivitas), dan menu profil.
 */
export default function Navbar({ onToggleSidebar, onToggleMobile }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/80 px-3 backdrop-blur-md sm:px-5">
      <button className="btn-ghost h-10 w-10 !p-0 lg:inline-flex hidden" onClick={onToggleSidebar} aria-label="Toggle sidebar">
        <i className="bi bi-list text-xl" />
      </button>
      <button className="btn-ghost h-10 w-10 !p-0 lg:hidden" onClick={onToggleMobile} aria-label="Buka menu">
        <i className="bi bi-list text-xl" />
      </button>

      <div className="hidden flex-1 sm:block">
        <GlobalSearch />
      </div>
      <div className="flex-1 sm:hidden" />

      <div className="flex items-center gap-1.5">
        <Clock />
        <InstallButton variant="ghost" className="!py-2" />
        <ThemeSwitcher compact />
        <NotificationBell />
        <ProfileMenu user={user} onLogout={logout} />
      </div>
    </header>
  );
}

function useOutside(ref, onClose) {
  useEffect(() => {
    const handler = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onClose]);
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));

  useEffect(() => {
    if (open) AuditService.recent(6).then(setItems);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button className="btn-ghost relative h-10 w-10 !p-0" onClick={() => setOpen((v) => !v)} aria-label="Notifikasi">
        <i className="bi bi-bell text-lg" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
      </button>
      {open && (
        <div className="glass absolute right-0 z-50 mt-2 w-80 p-2 shadow-card animate-fade-in">
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-sm font-semibold">Aktivitas Terbaru</p>
            <Link to="/laporan" className="text-xs text-brand hover:underline" onClick={() => setOpen(false)}>
              Lihat semua
            </Link>
          </div>
          <div className="max-h-80 space-y-0.5 overflow-y-auto">
            {items.map((it) => (
              <div key={it.id} className="flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-elevate">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                  <i className={`bi ${it.icon}`} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{it.description}</p>
                  <p className="text-xs text-muted">
                    {it.user} • {formatStamp(it.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOutside(ref, () => setOpen(false));

  const initials = (user?.name || '?')
    .split(' ')
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-elevate">
        {user?.avatar ? (
          <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-bold text-brand-contrast">
            {initials}
          </span>
        )}
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-semibold leading-tight">{user?.name}</span>
          <span className="block text-xs capitalize text-muted">{user?.role}</span>
        </span>
        <i className="bi bi-chevron-down hidden text-xs text-muted sm:block" />
      </button>
      {open && (
        <div className="glass absolute right-0 z-50 mt-2 w-52 p-1.5 shadow-card animate-fade-in">
          <Link to="/pengaturan" onClick={() => setOpen(false)} className="nav-link">
            <i className="bi bi-person-circle text-lg" /> Profil Saya
          </Link>
          <Link to="/pengaturan" onClick={() => setOpen(false)} className="nav-link">
            <i className="bi bi-gear text-lg" /> Pengaturan
          </Link>
          <hr className="my-1 border-border" />
          <button onClick={onLogout} className="nav-link w-full text-danger hover:bg-danger/10 hover:text-danger">
            <i className="bi bi-box-arrow-right text-lg" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

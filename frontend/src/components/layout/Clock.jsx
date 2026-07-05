import { useEffect, useState } from 'react';
import { usePrefs } from '../../core/PrefsContext.jsx';

/** Clock — jam & tanggal live mengikuti zona waktu terpilih. */
export default function Clock() {
  const { timezone } = usePrefs();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const fmt = (opts) => {
    try {
      return new Intl.DateTimeFormat('id-ID', { timeZone: timezone, ...opts }).format(now);
    } catch {
      return '';
    }
  };

  return (
    <div className="hidden items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 lg:flex"
      title={`Zona waktu: ${timezone}`}>
      <i className="bi bi-clock text-brand" />
      <span className="text-sm font-semibold tabular-nums">
        {fmt({ hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </span>
      <span className="text-xs text-muted">{fmt({ weekday: 'short', day: '2-digit', month: 'short' })}</span>
    </div>
  );
}

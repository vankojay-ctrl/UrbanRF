import { useEffect, useState } from 'react';
import { PredictionService } from '../services/PredictionService.js';
import { useToast } from '../core/ToastContext.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { config } from '../config/config.js';
import { pct } from '../helpers/format.js';
import { formatStamp } from '../helpers/datetime.js';
import {
  PENDIDIKAN, PENDAPATAN, FEATURE_FIELDS, EMPTY_RESPONDENT,
} from './responden/constants.js';

/**
 * Prediksi — input data → prediksi motif urbanisasi (probability + confidence) + riwayat.
 */
export default function Prediksi() {
  const { toast } = useToast();
  const [form, setForm] = useState({ ...EMPTY_RESPONDENT, nama: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const loadHistory = () => PredictionService.history({ pageSize: 8, page: 1 }).then((r) => setHistory(r.items));
  useEffect(() => { loadHistory(); }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await PredictionService.predict(form);
      setResult(res);
      loadHistory();
      toast(`Prediksi: ${res.predicted_label} (${pct(res.confidence)})`, { type: 'success' });
    } finally {
      setLoading(false);
    }
  };

  const classColor = config.URBANIZATION_CLASSES[result?.predicted]?.color;

  return (
    <>
      <PageHeader
        title="Hasil Prediksi"
        subtitle="Prediksi motif urbanisasi berdasarkan data input"
        breadcrumb={[{ label: 'Hasil Prediksi' }]}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Form input */}
        <Card title="Input Data" icon="bi-input-cursor-text">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Nama (opsional)</label>
              <input className="field" value={form.nama} onChange={(e) => set('nama', e.target.value)} placeholder="Nama responden" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Usia</label>
                <input type="number" className="field" value={form.usia} onChange={(e) => set('usia', Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Pendidikan</label>
                <select className="field" value={form.pendidikan} onChange={(e) => set('pendidikan', e.target.value)}>
                  {PENDIDIKAN.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Pendapatan Keluarga</label>
              <select className="field" value={form.pendapatan} onChange={(e) => set('pendapatan', e.target.value)}>
                {PENDAPATAN.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FEATURE_FIELDS.map((f) => (
                <div key={f.key} className="rounded-xl border border-border bg-surface p-2.5">
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs">{f.label}</label>
                    <span className="badge bg-brand/12 text-brand">{form[f.key]}</span>
                  </div>
                  <input type="range" min={1} max={5} value={form[f.key]}
                    onChange={(e) => set(f.key, Number(e.target.value))} className="w-full accent-brand" />
                </div>
              ))}
            </div>

            <button type="submit" className="btn-brand w-full" disabled={loading}>
              {loading ? <i className="bi bi-arrow-repeat animate-spin" /> : <i className="bi bi-magic" />}
              {loading ? 'Memprediksi…' : 'Prediksi Sekarang'}
            </button>
          </form>
        </Card>

        {/* Result */}
        <Card title="Hasil Prediksi" icon="bi-bullseye">
          {!result ? (
            <EmptyState icon="bi-magic" title="Belum ada prediksi"
              description="Isi data di sebelah kiri lalu klik Prediksi Sekarang." />
          ) : (
            <div className="animate-fade-in">
              <div className="rounded-2xl border-2 p-5 text-center" style={{ borderColor: classColor }}>
                <p className="text-sm text-muted">Prediksi Motif Urbanisasi</p>
                <p className="mt-1 font-display text-2xl font-bold" style={{ color: classColor }}>
                  {result.predicted_label}
                </p>
                <p className="mt-1 text-sm text-muted">Kelas {result.predicted}</p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-elevate px-4 py-1.5">
                  <i className="bi bi-shield-check text-success" />
                  <span className="text-sm font-semibold">Confidence {pct(result.confidence)}</span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <p className="text-sm font-semibold">Probabilitas per Kelas</p>
                {Object.entries(result.probabilities).map(([label, prob], i) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{label}</span>
                      <span className="font-semibold">{pct(prob)}</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-elevate">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${prob * 100}%`, background: config.URBANIZATION_CLASSES[i].color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* History */}
      <Card title="Riwayat Prediksi" icon="bi-clock-history" className="mt-4">
        {history.length === 0 ? (
          <EmptyState icon="bi-clock-history" title="Belum ada riwayat" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted">
                  <th className="px-2 py-2">Nama</th>
                  <th className="px-2 py-2">Prediksi</th>
                  <th className="px-2 py-2">Confidence</th>
                  <th className="px-2 py-2">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} className="border-b border-border/60 last:border-0 hover:bg-elevate/60">
                    <td className="px-2 py-2 font-medium">{h.nama}</td>
                    <td className="px-2 py-2"><Badge urbanClass={h.predicted} dot>{h.predicted_label}</Badge></td>
                    <td className="px-2 py-2 font-semibold">{pct(h.confidence)}</td>
                    <td className="px-2 py-2 text-muted">{formatStamp(h.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

import { useEffect, useState } from 'react';
import { RespondentService } from '../services/RespondentService.js';
import { PredictionService } from '../services/PredictionService.js';
import { EvaluationService } from '../services/EvaluationService.js';
import { AuditService } from '../services/AuditService.js';
import { useToast } from '../core/ToastContext.jsx';
import { exportToExcel, exportToPDF } from '../helpers/export.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { EXPORT_COLUMNS } from './responden/constants.js';
import { pct } from '../helpers/format.js';
import { formatStamp } from '../helpers/datetime.js';

/**
 * Laporan — pusat ekspor (Excel/PDF/Print) + riwayat aktivitas (audit log).
 */
export default function Laporan() {
  const { toast, alert } = useToast();
  const [logs, setLogs] = useState([]);

  useEffect(() => { AuditService.list({ limit: 40 }).then(setLogs); }, []);

  const exportRespondents = async (type) => {
    const { items } = await RespondentService.query({});
    if (!items.length) return alert('Tidak ada data.', { type: 'warning' });
    type === 'excel'
      ? exportToExcel(items, EXPORT_COLUMNS, 'laporan-responden')
      : exportToPDF(items, EXPORT_COLUMNS, 'laporan-responden', 'Laporan Data Responden');
    toast('Laporan responden diekspor.', { type: 'success' });
    AuditService.log({ action: 'export_report', description: `Ekspor laporan responden (${type})`, icon: 'bi-filetype-pdf' });
  };

  const exportPredictions = async (type) => {
    const { items } = await PredictionService.history({});
    const cols = [
      { key: 'id', label: 'ID' }, { key: 'nama', label: 'Nama' },
      { key: 'predicted_label', label: 'Prediksi' }, { key: 'confidence', label: 'Confidence' },
      { key: 'created_at', label: 'Waktu' },
    ];
    const rows = items.map((r) => ({ ...r, confidence: pct(r.confidence) }));
    type === 'excel'
      ? exportToExcel(rows, cols, 'laporan-prediksi')
      : exportToPDF(rows, cols, 'laporan-prediksi', 'Laporan Riwayat Prediksi');
    toast('Laporan prediksi diekspor.', { type: 'success' });
  };

  const exportEvaluation = async () => {
    const ev = await EvaluationService.get();
    const rows = ev.classification_report.map((r) => ({
      kelas: r.label, precision: r.precision, recall: r.recall, f1: r.f1, support: r.support,
    }));
    exportToPDF(
      rows,
      [{ key: 'kelas', label: 'Kelas' }, { key: 'precision', label: 'Precision' },
       { key: 'recall', label: 'Recall' }, { key: 'f1', label: 'F1' }, { key: 'support', label: 'Support' }],
      'laporan-evaluasi', `Laporan Evaluasi Model — Akurasi ${pct(ev.accuracy)}`
    );
    toast('Laporan evaluasi diekspor.', { type: 'success' });
  };

  const REPORTS = [
    {
      title: 'Data Responden', desc: 'Seluruh data responden penelitian.', icon: 'bi-people-fill', tone: 'brand',
      actions: [
        { label: 'Excel', icon: 'bi-file-earmark-excel', cls: 'text-success', onClick: () => exportRespondents('excel') },
        { label: 'PDF', icon: 'bi-file-earmark-pdf', cls: 'text-danger', onClick: () => exportRespondents('pdf') },
      ],
    },
    {
      title: 'Riwayat Prediksi', desc: 'Log seluruh prediksi yang dijalankan.', icon: 'bi-magic', tone: 'info',
      actions: [
        { label: 'Excel', icon: 'bi-file-earmark-excel', cls: 'text-success', onClick: () => exportPredictions('excel') },
        { label: 'PDF', icon: 'bi-file-earmark-pdf', cls: 'text-danger', onClick: () => exportPredictions('pdf') },
      ],
    },
    {
      title: 'Evaluasi Model', desc: 'Metrik & classification report.', icon: 'bi-graph-up-arrow', tone: 'warning',
      actions: [
        { label: 'PDF', icon: 'bi-file-earmark-pdf', cls: 'text-danger', onClick: exportEvaluation },
        { label: 'Print', icon: 'bi-printer', cls: 'text-muted', onClick: () => window.print() },
      ],
    },
  ];

  const TONE = { brand: 'bg-brand/12 text-brand', info: 'bg-info/12 text-info', warning: 'bg-warning/15 text-warning' };

  return (
    <>
      <PageHeader
        title="Laporan"
        subtitle="Ekspor data & pantau riwayat aktivitas sistem"
        breadcrumb={[{ label: 'Laporan' }]}
        action={<button className="btn-outline" onClick={() => window.print()}><i className="bi bi-printer" /> Print</button>}
      />

      {/* Kartu ekspor */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <div key={r.title} className="card p-5">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${TONE[r.tone]}`}>
              <i className={`bi ${r.icon} text-xl`} />
            </span>
            <h3 className="mt-3 font-semibold">{r.title}</h3>
            <p className="text-sm text-muted">{r.desc}</p>
            <div className="mt-4 flex gap-2">
              {r.actions.map((a) => (
                <button key={a.label} className="btn-outline flex-1 !py-2 text-sm" onClick={a.onClick}>
                  <i className={`bi ${a.icon} ${a.cls}`} /> {a.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Audit log */}
      <Card title="Riwayat Aktivitas (Audit Log)" icon="bi-clock-history" className="mt-4"
        subtitle="Rekam jejak aktivitas pengguna pada sistem">
        {logs.length === 0 ? (
          <EmptyState icon="bi-clock-history" title="Belum ada aktivitas" />
        ) : (
          <ol className="relative space-y-1 border-l border-border pl-4">
            {logs.map((l) => (
              <li key={l.id} className="relative py-2">
                <span className="absolute -left-[22px] grid h-8 w-8 place-items-center rounded-full bg-brand/10 text-brand">
                  <i className={`bi ${l.icon} text-sm`} />
                </span>
                <div className="flex flex-wrap items-center gap-x-2">
                  <p className="text-sm font-medium">{l.description}</p>
                  <span className="badge bg-elevate text-muted">{l.action}</span>
                </div>
                <p className="text-xs text-muted">{l.user} • {l.role} • {formatStamp(l.created_at)}</p>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}

import { createRepository } from '../repositories/createRepository.js';
import { AuditService } from './AuditService.js';
import { config } from '../config/config.js';
import { stampNow } from '../helpers/datetime.js';
import predictions from '../assets/mock/prediction.json';

/**
 * PredictionService — riwayat prediksi + simulasi prediksi baru (mock).
 * Saat backend aktif: predict() -> POST /predict (memanggil model Random Forest).
 */
const repo = createRepository('predictions', predictions, { searchable: ['nama', 'predicted_label'] });

export const PredictionService = {
  async history(params = {}) {
    // Mode REST: GET /predictions (backend mengembalikan array).
    if (!config.ENABLE_MOCK) {
      const res = await fetch(`${config.API_BASE_URL}/predictions?limit=${params.pageSize || 20}`);
      if (!res.ok) return { items: [], total: 0 };
      let items = await res.json();
      if (params.search) {
        const q = String(params.search).toLowerCase();
        items = items.filter(
          (p) => p.nama?.toLowerCase().includes(q) || p.predicted_label?.toLowerCase().includes(q)
        );
      }
      return { items, total: items.length };
    }
    return repo.list({ sortBy: 'id', sortDir: 'desc', ...params });
  },

  /**
   * Prediksi. Mode REST: POST /predict (model Random Forest di backend).
   * Mode mock: simulasi aturan sederhana di sisi klien.
   */
  async predict(input) {
    if (!config.ENABLE_MOCK) {
      const res = await fetch(`${config.API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error('Gagal menjalankan prediksi.');
      return res.json(); // { nama, predicted, predicted_label, confidence, probabilities }
    }

    const skor =
      (Number(input.aspirasi_urbanisasi) || 0) * 2 +
      (Number(input.persepsi_peluang_kota) || 0) -
      (Number(input.kesempatan_kerja_desa) || 0);
    const predicted = skor >= 9 ? 2 : skor >= 5 ? 1 : 0;

    // Confidence semu dari jarak antar-kelas
    const confidence = Math.min(0.99, 0.7 + Math.abs(skor - 7) * 0.03);
    const probs = [0.05, 0.05, 0.05];
    probs[predicted] = confidence;
    const sisa = 1 - confidence;
    const others = [0, 1, 2].filter((x) => x !== predicted);
    probs[others[0]] = Number((sisa * 0.6).toFixed(3));
    probs[others[1]] = Number((sisa * 0.4).toFixed(3));

    const result = {
      nama: input.nama || 'Anonim',
      predicted,
      predicted_label: config.URBANIZATION_CLASSES[predicted].label,
      confidence: Number(confidence.toFixed(3)),
      probabilities: {
        'Tidak Urbanisasi': probs[0],
        'Urbanisasi Menetap': probs[1],
        'Urbanisasi Fleksibel': probs[2],
      },
      input,
    };

    await repo.create({
      nama: result.nama,
      usia: input.usia,
      pendidikan: input.pendidikan,
      pendapatan: input.pendapatan,
      predicted,
      predicted_label: result.predicted_label,
      confidence: result.confidence,
      probabilities: result.probabilities,
      created_at: stampNow(),
    });

    AuditService.log({
      action: 'run_prediction',
      description: `Prediksi: ${result.nama} -> ${result.predicted_label}`,
      icon: 'bi-magic',
    });
    return result;
  },
};

export default PredictionService;

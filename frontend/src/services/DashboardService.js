import { RespondentService } from './RespondentService.js';
import { EvaluationService } from './EvaluationService.js';
import { config } from '../config/config.js';

/**
 * DashboardService — mengagregasi data dari service lain menjadi payload dashboard.
 * Angka kartu & distribusi dihitung dari data responden aktual (bukan hard-code),
 * sehingga tetap konsisten saat data berubah.
 */
export const DashboardService = {
  async overview({ dataset = 'all' } = {}) {
    // Mode REST: ambil payload dashboard yang sudah diagregasi backend.
    if (!config.ENABLE_MOCK) {
      const res = await fetch(`${config.API_BASE_URL}/dashboard`);
      if (!res.ok) throw new Error('Gagal memuat data dashboard.');
      const data = await res.json();
      return { ...data, filteredTotal: data.cards?.total_responden ?? 0 };
    }

    const [stats, latest, summary, featureImportance] = await Promise.all([
      RespondentService.stats(),
      RespondentService.latest(5),
      EvaluationService.summary(),
      EvaluationService.featureImportance(),
    ]);

    // Filter dashboard sederhana: sesuaikan angka bila memfokus training/testing.
    let total = stats.total;
    if (dataset === 'training') total = stats.training;
    else if (dataset === 'testing') total = stats.testing;

    const distribution = config.URBANIZATION_CLASSES.map((cls) => ({
      ...cls,
      count: stats.distribution[cls.value] ?? 0,
      percentage: stats.total ? ((stats.distribution[cls.value] / stats.total) * 100).toFixed(1) : '0',
    }));

    return {
      cards: {
        total_responden: stats.total,
        data_training: stats.training,
        data_testing: stats.testing,
        training_ratio: stats.total ? Math.round((stats.training / stats.total) * 100) : 0,
        testing_ratio: stats.total ? Math.round((stats.testing / stats.total) * 100) : 0,
        accuracy: summary.accuracy,
      },
      filteredTotal: total,
      distribution,
      featureImportance,
      latest,
      evaluation: summary,
    };
  },
};

export default DashboardService;

import { createRepository } from '../repositories/createRepository.js';
import { AuditService } from './AuditService.js';
import { config } from '../config/config.js';
import respondents from '../assets/mock/respondent.json';

/**
 * RespondentService — CRUD data responden + query untuk tabel (search/sort/paginate/filter).
 * Semua akses UI ke data responden HARUS lewat service ini.
 */
const repo = createRepository('respondents', respondents, {
  searchable: ['nama', 'pendidikan', 'pekerjaan', 'daerah_asal', 'status_label'],
});

export const RespondentService = {
  query(params = {}) {
    return repo.list(params);
  },

  all() {
    return repo.list();
  },

  get(id) {
    return repo.get(id);
  },

  async create(payload) {
    const created = await repo.create(payload);
    AuditService.log({
      action: 'create_respondent',
      description: `Menambah responden: ${created.nama}`,
      icon: 'bi-person-plus',
    });
    return created;
  },

  async update(id, payload) {
    const updated = await repo.update(id, payload);
    AuditService.log({
      action: 'update_respondent',
      description: `Memperbarui responden: ${updated?.nama ?? id}`,
      icon: 'bi-pencil-square',
    });
    return updated;
  },

  async remove(id) {
    const ok = await repo.remove(id);
    AuditService.log({
      action: 'delete_respondent',
      description: `Menghapus responden #${id}`,
      icon: 'bi-trash',
    });
    return ok;
  },

  /** Impor massal dari Excel/CSV. */
  async bulkCreate(rows) {
    const created = [];
    for (const row of rows) {
      created.push(await repo.create(row));
    }
    AuditService.log({
      action: 'import_respondent',
      description: `Impor ${created.length} responden dari berkas`,
      icon: 'bi-file-earmark-arrow-up',
    });
    return created;
  },

  /** Statistik ringkas (total/training/testing/distribusi). */
  async stats() {
    // Mode REST: ambil dari /dashboard (backend menghitung dari seluruh data,
    // menghindari batas pagination GET /respondents).
    if (!config.ENABLE_MOCK) {
      const res = await fetch(`${config.API_BASE_URL}/dashboard`);
      if (res.ok) {
        const d = await res.json();
        return {
          total: d.cards.total_responden,
          training: d.cards.data_training,
          testing: d.cards.data_testing,
          distribution: (d.distribution || []).map((x) => x.count),
        };
      }
    }
    const { items } = await repo.list();
    const total = items.length;
    const training = items.filter((r) => r.dataset === 'training').length;
    const testing = total - training;
    const distribution = [0, 1, 2].map((cls) => items.filter((r) => r.status_urbanisasi === cls).length);
    return { total, training, testing, distribution };
  },

  /** Responden terbaru untuk kartu dashboard. */
  async latest(limit = 5) {
    const { items } = await repo.list({ sortBy: 'id', sortDir: 'asc' });
    return items.slice(0, limit);
  },
};

export default RespondentService;

import { createRepository } from '../repositories/createRepository.js';
import evaluation from '../assets/mock/evaluation.json';
import featureImportance from '../assets/mock/feature_importance.json';

/**
 * EvaluationService — metrik evaluasi model + feature importance.
 */
const evalRepo = createRepository('evaluation', evaluation);
const fiRepo = createRepository('feature-importance', featureImportance);

export const EvaluationService = {
  get() {
    return evalRepo.document();
  },

  async featureImportance() {
    // Backend REST mengembalikan array; MockRepository mengembalikan { items }.
    const r = await fiRepo.list();
    return Array.isArray(r) ? r : r.items ?? [];
  },

  async summary() {
    const e = await evalRepo.document();
    return {
      accuracy: e.accuracy,
      precision: e.precision,
      recall: e.recall,
      f1_score: e.f1_score,
      confusion_matrix: e.confusion_matrix,
      training_info: e.training_info,
    };
  },
};

export default EvaluationService;

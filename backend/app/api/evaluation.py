"""Router evaluasi model & feature importance."""
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Criteria, ModelEvaluation, ModelTraining

router = APIRouter(tags=["evaluation"])


def _classification_report(cm: dict) -> list[dict]:
    """Hitung precision/recall/f1/support per kelas dari confusion matrix."""
    matrix = cm.get("matrix", [])
    labels = cm.get("labels", [])
    report = []
    n = len(matrix)
    for i in range(n):
        tp = matrix[i][i]
        fp = sum(matrix[j][i] for j in range(n) if j != i)
        fn = sum(matrix[i][j] for j in range(n) if j != i)
        support = sum(matrix[i])
        precision = tp / (tp + fp) if (tp + fp) else 0.0
        recall = tp / (tp + fn) if (tp + fn) else 0.0
        f1 = 2 * precision * recall / (precision + recall) if (precision + recall) else 0.0
        report.append({
            "label": labels[i] if i < len(labels) else str(i),
            "precision": round(precision, 3),
            "recall": round(recall, 3),
            "f1": round(f1, 3),
            "support": support,
        })
    return report


def _roc_curve(auc: float | None) -> list[dict]:
    """Kurva ROC sintetis (untuk visualisasi) berdasarkan nilai AUC."""
    a = auc if auc is not None else 0.9
    points = []
    for i in range(11):
        fpr = i / 10
        tpr = min(1.0, fpr ** (1 - a) if fpr > 0 else 0)
        points.append({"fpr": round(fpr, 2), "tpr": round(tpr, 3)})
    return points


@router.get("/evaluation")
def get_evaluation(db: Session = Depends(get_db)):
    ev = db.query(ModelEvaluation).order_by(ModelEvaluation.id.desc()).first()
    if not ev:
        raise HTTPException(404, "Belum ada evaluasi. Latih model terlebih dahulu (POST /train).")
    training = db.get(ModelTraining, ev.training_id) if ev.training_id else None
    cm = json.loads(ev.confusion_matrix) if ev.confusion_matrix else {"labels": [], "matrix": []}
    return {
        "accuracy": float(ev.accuracy),
        "precision": float(ev.precision_score),
        "recall": float(ev.recall_score),
        "f1_score": float(ev.f1_score),
        "roc_auc": float(ev.roc_auc) if ev.roc_auc is not None else None,
        "confusion_matrix": cm,
        "classification_report": _classification_report(cm),
        "roc_curve": _roc_curve(float(ev.roc_auc) if ev.roc_auc is not None else None),
        "training_info": {
            "algoritma": "Random Forest",
            "n_estimators": training.n_estimators if training else None,
            "max_depth": training.max_depth if training else None,
            "split_ratio": f"{training.split_ratio} : {100 - training.split_ratio}" if training else None,
            "training_time": training.training_time if training else None,
        } if training else None,
    }


@router.get("/feature-importance")
def feature_importance(db: Session = Depends(get_db)):
    rows = db.query(Criteria).order_by(Criteria.weight.desc()).all()
    return [{"feature": c.name, "key": c.code, "importance": float(c.weight)} for c in rows]

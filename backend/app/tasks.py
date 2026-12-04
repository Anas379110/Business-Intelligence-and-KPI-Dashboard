"""Celery report tasks. Dev runs eagerly (no broker needed); production uses Redis via env."""
import os
from celery import Celery

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
celery_app = Celery("kpi_reports", broker=REDIS_URL, backend=REDIS_URL)
if os.getenv("CELERY_EAGER", "1") == "1":
    celery_app.conf.update(task_always_eager=True, task_eager_propagates=True)

EXPORT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "exports")
os.makedirs(EXPORT_DIR, exist_ok=True)

@celery_app.task(name="reports.pdf")
def generate_pdf():
    from .db import SessionLocal
    from .models import MetricDaily
    from .analytics import kpis
    from .reports import build_pdf
    db = SessionLocal()
    try:
        rows = db.query(MetricDaily).order_by(MetricDaily.date).all()
        data = build_pdf(kpis(rows), rows)
        path = os.path.join(EXPORT_DIR, "kpi-report.pdf")
        with open(path, "wb") as f:
            f.write(data)
        return {"path": path, "bytes": len(data)}
    finally:
        db.close()

@celery_app.task(name="reports.xlsx")
def generate_xlsx():
    from .db import SessionLocal
    from .models import MetricDaily
    from .analytics import kpis
    from .reports import build_xlsx
    db = SessionLocal()
    try:
        rows = db.query(MetricDaily).order_by(MetricDaily.date).all()
        data = build_xlsx(kpis(rows), rows)
        path = os.path.join(EXPORT_DIR, "kpi-report.xlsx")
        with open(path, "wb") as f:
            f.write(data)
        return {"path": path, "bytes": len(data)}
    finally:
        db.close()

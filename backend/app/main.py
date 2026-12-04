import json
import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from .db import get_db
from .models import MetricDaily, Dashboard
from .seed import seed
from .analytics import kpis, series, FIELDS
from .tasks import generate_pdf, generate_xlsx, EXPORT_DIR

app = FastAPI(title="Mizan BI — KPI Dashboard API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
def startup():
    seed()

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/metrics")
def list_metrics():
    return {"metrics": list(FIELDS)}

@app.get("/api/metrics/{field}")
def metric_series(field: str, db: Session = Depends(get_db)):
    if field not in FIELDS:
        raise HTTPException(404, f"unknown metric {field}")
    rows = db.query(MetricDaily).order_by(MetricDaily.date).all()
    return {"metric": field, "points": series(rows, field)}

@app.get("/api/kpis")
def get_kpis(db: Session = Depends(get_db)):
    rows = db.query(MetricDaily).order_by(MetricDaily.date).all()
    return kpis(rows)

class DashboardIn(BaseModel):
    name: str
    layout: list

@app.get("/api/dashboards")
def list_dashboards(db: Session = Depends(get_db)):
    return [{"id": d.id, "name": d.name, "layout": json.loads(d.layout)} for d in db.query(Dashboard).all()]

@app.post("/api/dashboards", status_code=201)
def create_dashboard(payload: DashboardIn, db: Session = Depends(get_db)):
    d = Dashboard(name=payload.name, layout=json.dumps(payload.layout))
    db.add(d)
    db.commit()
    db.refresh(d)
    return {"id": d.id, "name": d.name, "layout": payload.layout}

@app.put("/api/dashboards/{dashboard_id}")
def update_dashboard(dashboard_id: int, payload: DashboardIn, db: Session = Depends(get_db)):
    d = db.get(Dashboard, dashboard_id)
    if not d:
        raise HTTPException(404, "dashboard not found")
    d.name = payload.name
    d.layout = json.dumps(payload.layout)
    db.commit()
    return {"id": d.id, "name": d.name, "layout": payload.layout}

@app.delete("/api/dashboards/{dashboard_id}", status_code=204)
def delete_dashboard(dashboard_id: int, db: Session = Depends(get_db)):
    d = db.get(Dashboard, dashboard_id)
    if not d:
        raise HTTPException(404, "dashboard not found")
    db.delete(d)
    db.commit()

@app.post("/api/reports/{kind}")
def make_report(kind: str):
    if kind == "pdf":
        result = generate_pdf.delay()
    elif kind == "xlsx":
        result = generate_xlsx.delay()
    else:
        raise HTTPException(404, "unknown report kind")
    out = result.get(timeout=60)
    return {"task_id": result.id, **out}

@app.get("/api/reports/{kind}/download")
def download_report(kind: str):
    names = {"pdf": "kpi-report.pdf", "xlsx": "kpi-report.xlsx"}
    if kind not in names:
        raise HTTPException(404, "unknown report kind")
    path = os.path.join(EXPORT_DIR, names[kind])
    if not os.path.exists(path):
        raise HTTPException(404, "report not generated yet")
    return FileResponse(path, filename=names[kind])

# Serve the built frontend (single-service deploy) when ./static exists.
_static_dir = os.path.join(os.path.dirname(__file__), "..", "static")
if os.path.isdir(_static_dir):
    from fastapi.staticfiles import StaticFiles
    app.mount("/", StaticFiles(directory=_static_dir, html=True), name="static")

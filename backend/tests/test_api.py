from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_and_kpis():
    assert client.get("/api/health").json()["status"] == "ok"
    k = client.get("/api/kpis").json()
    for field in ("mrr", "mrr_growth_pct", "churn_rate_pct", "arpu", "signups_30d", "avg_nps_30d"):
        assert field in k

def test_series_and_unknown_metric():
    r = client.get("/api/metrics/mrr")
    assert r.status_code == 200 and len(r.json()["points"]) == 365
    assert client.get("/api/metrics/nope").status_code == 404

def test_dashboard_crud():
    r = client.post("/api/dashboards", json={"name": "Test board", "layout": [{"type": "kpi", "metric": "mrr", "title": "MRR"}]})
    assert r.status_code == 201
    did = r.json()["id"]
    r = client.put(f"/api/dashboards/{did}", json={"name": "Renamed", "layout": []})
    assert r.json()["name"] == "Renamed"
    assert client.delete(f"/api/dashboards/{did}").status_code == 204
    assert client.delete(f"/api/dashboards/{did}").status_code == 404

def test_reports_generate_valid_files():
    r = client.post("/api/reports/pdf")
    assert r.status_code == 200 and r.json()["bytes"] > 500
    data = client.get("/api/reports/pdf/download").content
    assert data[:5] == b"%PDF-"
    r = client.post("/api/reports/xlsx")
    assert r.status_code == 200
    data = client.get("/api/reports/xlsx/download").content
    assert data[:2] == b"PK"
    import io, openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(data))
    assert set(wb.sheetnames) == {"KPIs", "Daily metrics"}
    assert wb["Daily metrics"].max_row == 366

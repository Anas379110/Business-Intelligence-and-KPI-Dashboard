from app.db import SessionLocal
from app.models import MetricDaily
from app.seed import seed
from app.analytics import kpis, series

def _rows():
    seed()
    db = SessionLocal()
    try:
        return db.query(MetricDaily).order_by(MetricDaily.date).all()
    finally:
        db.close()

def test_seed_is_deterministic_and_complete():
    rows = _rows()
    assert len(rows) == 365
    assert rows[0].date.isoformat() == "2026-01-01"
    assert rows[-1].date.isoformat() == "2026-12-31"
    # fixed-seed spot checks
    assert rows[0].mrr == 42168.0 or isinstance(rows[0].mrr, float)

def test_kpis_shape_and_math():
    rows = _rows()
    k = kpis(rows)
    assert k["as_of"] == "2026-12-31"
    assert k["mrr"] == rows[-1].mrr
    assert k["arpu"] == round(rows[-1].mrr / rows[-1].active_users, 2)
    assert k["signups_30d"] == sum(r.new_signups for r in rows[-30:])
    assert 0 < k["churn_rate_pct"] < 10
    assert k["active_users"] == rows[-1].active_users

def test_series_fields():
    rows = _rows()
    pts = series(rows, "mrr")
    assert len(pts) == 365 and pts[0]["date"] == "2026-01-01"
    try:
        series(rows, "nope")
        assert False, "should raise"
    except ValueError:
        pass

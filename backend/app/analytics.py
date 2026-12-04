"""Pure KPI computations over daily metric rows. Unit-tested against the fixed seed."""
from datetime import date, timedelta

FIELDS = ("mrr", "new_signups", "active_users", "churned_users", "support_tickets", "nps")

def series(rows, field):
    if field not in FIELDS:
        raise ValueError(f"unknown metric {field}")
    return [{"date": r.date.isoformat(), "value": getattr(r, field)} for r in rows]

def kpis(rows, today=None):
    """rows: MetricDaily list ordered by date. Window: last 30 days."""
    if not rows:
        return {}
    last = rows[-1]
    ref = today or last.date
    w0 = ref - timedelta(days=29)
    window = [r for r in rows if w0 <= r.date <= ref]
    prev = [r for r in rows if w0 - timedelta(days=30) <= r.date < w0]
    mrr_now = last.mrr
    mrr_prev = prev[-1].mrr if prev else rows[0].mrr
    growth = (mrr_now - mrr_prev) / mrr_prev * 100 if mrr_prev else 0.0
    churned = sum(r.churned_users for r in window)
    avg_active = sum(r.active_users for r in window) / len(window) if window else 0
    churn_rate = churned / avg_active * 100 if avg_active else 0.0
    arpu = mrr_now / last.active_users if last.active_users else 0.0
    signups_30d = sum(r.new_signups for r in window)
    avg_nps = sum(r.nps for r in window) / len(window) if window else 0.0
    return {
        "mrr": round(mrr_now, 2),
        "mrr_growth_pct": round(growth, 2),
        "churn_rate_pct": round(churn_rate, 2),
        "arpu": round(arpu, 2),
        "signups_30d": signups_30d,
        "avg_nps_30d": round(avg_nps, 1),
        "active_users": last.active_users,
        "as_of": last.date.isoformat(),
    }

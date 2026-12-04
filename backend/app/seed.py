"""Deterministic fictional seed: Mizan Analytics, a fictional B2B SaaS.
365 days of daily metrics starting 2026-01-01. Same output on every run."""
import random
from datetime import date, timedelta
from .db import Base, engine, SessionLocal
from .models import MetricDaily, Dashboard

START = date(2026, 1, 1)
DAYS = 365

def seed(db=None):
    Base.metadata.create_all(engine)
    own = db is None
    db = db or SessionLocal()
    try:
        if db.query(MetricDaily).count() == 0:
            rng = random.Random(20260101)
            mrr, active = 42000.0, 3100
            rows = []
            for i in range(DAYS):
                d = START + timedelta(days=i)
                growth = 1 + rng.uniform(-0.004, 0.012)
                mrr = round(mrr * growth, 2)
                signups = max(5, int(28 + 18 * rng.random() + 6 * (i % 7 == 5)))
                churned = max(0, int(active * rng.uniform(0.0005, 0.0022)))
                active = max(1000, active + signups - churned)
                tickets = max(0, int(12 + 9 * rng.random() + active / 3000))
                nps = round(min(80, max(10, 42 + 18 * rng.random())), 1)
                rows.append(MetricDaily(date=d, mrr=mrr, new_signups=signups,
                                        active_users=active, churned_users=churned,
                                        support_tickets=tickets, nps=nps))
            db.add_all(rows)
        if db.query(Dashboard).count() == 0:
            db.add(Dashboard(name="Executive overview", layout=(
                '[{"type":"kpi","metric":"mrr","title":"MRR"},'
                '{"type":"kpi","metric":"churn_rate","title":"Churn rate"},'
                '{"type":"kpi","metric":"arpu","title":"ARPU"},'
                '{"type":"line","metric":"mrr","title":"MRR trend"},'
                '{"type":"bar","metric":"new_signups","title":"New signups"},'
                '{"type":"doughnut","metric":"support_tickets","title":"Support load"}]')))
        db.commit()
    finally:
        if own:
            db.close()

if __name__ == "__main__":
    seed()
    print("seeded")

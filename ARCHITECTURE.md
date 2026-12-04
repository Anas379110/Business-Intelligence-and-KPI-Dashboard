# Architecture — Mizan BI (fictional KPI dashboard)

```
frontend (React/TS, Vite) ──/api──> FastAPI ──> SQLite (dev) / PostgreSQL (compose)
                                     │
                                     ├─ analytics.py: pure KPI functions (windowed aggregates)
                                     ├─ dashboards: widget layout JSON, CRUD
                                     └─ Celery tasks ──> exports/*.pdf|xlsx
                                          eager in dev, Redis broker + worker in compose
```

- Analytics are pure functions over ordered daily rows so they are unit-testable against the fixed seed; the API layer only queries and serializes.
- Charts render client-side: D3 owns SVG charts (which makes PNG/SVG export a serialization problem, not a rendering one); Chart.js renders the doughnut (CSV export only).
- Report builders return bytes and are independently testable; Celery tasks only orchestrate DB read, build, and file write.

Failure modes: unknown metric -> 404; missing dashboard -> 404; report requested before generation -> 404 on download.

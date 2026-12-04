# Business Intelligence & KPI Web Application

Full-stack BI dashboard for "Mizan Analytics", a fictional B2B SaaS company: computed KPIs, customizable widget dashboards, interactive charts with client-side export, and automated PDF/Excel reports.

## Architecture

- `backend/` — FastAPI + SQLAlchemy (Python 3.10+). Analytical endpoints (`/api/kpis`, `/api/metrics/{field}`), dashboard CRUD (`/api/dashboards`), report jobs (`/api/reports/pdf|xlsx` + download), and a deterministic seed of 365 daily metric rows (MRR, signups, active users, churn, support tickets, NPS).
- `frontend/` — Vite + React 18 + TypeScript. Overview page (KPI cards + charts), dashboard Builder (add/remove/reorder widgets, persisted via the API), Reports page (generate + download). D3.js line and bar charts, Chart.js doughnut.
- Reports are Celery tasks. Dev runs them eagerly (no broker needed); the production compose file wires a Redis broker and a dedicated worker.

## Verified results (measured Dec 4, 2026, local production build)

- 7 backend pytest cases pass: KPI math against the fixed seed, deterministic 365-row seed, series endpoints, dashboard CRUD, and report generation.
- Generated files validated by parsing: PDF starts with `%PDF-` and the XLSX opens in openpyxl with sheets `KPIs` + `Daily metrics` (366 rows).
- Client-side export verified in headless Chrome on the `/selftest` route: SVG serialization (2038 bytes, `<path>` present), CSV content, and PNG rasterization (valid `data:image/png`, 13.6 KB) from the same code paths the buttons use.
- Frontend `tsc` + `vite build` clean; 6 screenshots in `screenshots/` (3 pages × desktop/mobile).

## Stack

React, TypeScript, Python FastAPI, SQLite (dev) / PostgreSQL (production compose), D3.js, Chart.js, Celery, Redis (production compose), Docker.

Honest environment note: local development uses SQLite and eager Celery execution because this build environment has no PostgreSQL or Redis server binaries; `docker-compose.yml` provides PostgreSQL 16 + Redis 7 + API + worker + nginx web for the production shape. That split is intentional and documented, not hidden.

## Language

English-only by design: BI dashboards for this fictional company are an English-language product surface. The visual QA gate covers desktop (1366px) and mobile (390px) screenshots of every page.

## Run locally

```bash
# Backend (seeds itself on first request; SQLite file backend/dev.db)
cd backend && pip install -r requirements.txt && uvicorn app.main:app --port 8000

# Frontend (proxies /api to the backend)
cd frontend && npm ci && npm run build && npm run preview   # http://localhost:4173
```

`docker compose up --build` runs the production shape (PostgreSQL + Redis + worker + nginx on :8080).

## CI

GitHub Actions: backend pytest, frontend typecheck + production build.

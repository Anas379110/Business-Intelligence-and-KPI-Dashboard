# Decisions

## 01 — SQLite in dev, PostgreSQL in compose
The sandbox has no PostgreSQL server binary, so a local Postgres was impossible to verify. Instead of claiming Postgres untested, dev uses SQLite and the production shape ships in docker-compose (Postgres 16). The DATABASE_URL switch is one env var; SQLAlchemy keeps the code identical.

## 02 — Celery eager in dev, Redis broker in compose
Same reasoning: no Redis server binary locally. Tasks are real Celery tasks with the same signatures; dev executes them eagerly (verified end-to-end through the API), production runs a worker against Redis 7.

## 03 — D3 for exportable charts, Chart.js for the doughnut
PNG/SVG export needs serializable SVG; D3 gives full control of the SVG tree. The doughnut uses Chart.js (canvas), so it exports CSV only — the UI hides PNG/SVG buttons there instead of silently exporting the wrong chart.

## 04 — Deterministic fictional seed
A fixed PRNG seed makes KPI math verifiable in CI: tests assert exact expected values (signups sums, ARPU) rather than shapes of random data.

## 05 — English-only UI
Declared in README: the fictional product surface is English. Visual QA covers desktop and mobile of every page.

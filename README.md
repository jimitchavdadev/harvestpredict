# HarvestPredict — XGBoost Quantile Yield Forecasting

HarvestPredict is a full-stack agricultural yield forecasting application that pairs a **FastAPI + XGBoost** quantile regression backend (`P10` / `P50` / `P90` uncertainty bands) and **SQLite** scenario persistence with an accessible **React 19 + TypeScript + Vite** dashboard.

## Table of Contents

- [Problem Statement](#problem-statement)
- [Key Capabilities](#key-capabilities)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Data Model & API Overview](#data-model--api-overview)
- [Security & Validation](#security--validation)
- [Project Structure](#project-structure)
- [Local Setup, Running & Testing](#local-setup-running--testing)
- [Verified Test Results](#verified-test-results)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)
- [Contributing](#contributing)

## Problem Statement

Single-point crop yield estimates hide weather and agronomic downside risk. HarvestPredict computes calibrated conservative (`P10`), median (`P50`), and optimistic (`P90`) yield bands (`t/ha` and total expected tonnes) across crops (`Wheat`, `Corn`, `Rice`, `Soybean`, `Barley`) and persists scenarios side-by-side for comparison.

## Key Capabilities

- **True Quantile Regression (`reg:quantileerror`):** Trains three XGBoost regressors (`quantile_alpha = 0.1`, `0.5`, `0.9`) with crop encoding and monotonic post-prediction bounds.
- **SQLite Scenario Persistence:** Persists submitted forecasts across server restarts and browser reloads via parameterized SQLite queries (`GET /api/v1/forecasts`, `POST /api/v1/forecast`, `DELETE /api/v1/forecasts/{id}`).
- **Interactive Dashboard:** Displays KPI summary cards, labeled scenario inputs, persisted comparison table with deletion, inline `[role="alert"]` validation errors, and responsive mobile/tablet layout.

## Application Screenshots

Screenshots captured directly from the live React 19 + FastAPI + SQLite stack during Playwright E2E execution (`frontend/e2e/harvestpredict.spec.ts`):

| Desktop Dashboard & Persisted Comparison | Mobile Responsive Layout (`375x812`) |
|---|---|
| ![HarvestPredict Desktop Dashboard](./docs/assets/screenshots/dashboard.png) | ![HarvestPredict Mobile Layout](./docs/assets/screenshots/mobile-dashboard.png) |

| Screenshot | What It Demonstrates | Verification Scenario |
|---|---|---|
| [`dashboard.png`](./docs/assets/screenshots/dashboard.png) | Corn scenario (`40 ha`, `NDVI 0.82`) persisted in SQLite and rendered after `page.reload()` | `harvestpredict.spec.ts` |
| [`mobile-dashboard.png`](./docs/assets/screenshots/mobile-dashboard.png) | Single-column mobile layout with zero horizontal overflow and live `422` validation alert | `harvestpredict.spec.ts` |

## Technology Stack

- **Backend:** Python 3.14, FastAPI, Uvicorn, Pydantic v2, XGBoost (`reg:quantileerror`), Pandas, NumPy, SQLite (`sqlite3`)
- **Frontend:** React 19, TypeScript 5.7, Vite 6
- **Testing:** Pytest + FastAPI `TestClient`, Playwright Chromium E2E

## System Architecture

```mermaid
flowchart LR
  UI["React 19 SPA (frontend/src/App.tsx)"] -->|JSON over HTTP| API["FastAPI API (backend/app.py)"]
  API --> ML["XGBoost Quantile Models (P10 / P50 / P90)"]
  API --> DB["SQLite Persistence (backend/storage.py)"]
```

## Data Model & API Overview

- **SQLite Table (`forecasts`):** Stores `id`, `crop`, `area_ha`, `ndvi_mean`, `rainfall_mm`, `gdd_accumulated`, `soil_organic_pct`, `yield_t_ha_p10`, `yield_t_ha_p50`, `yield_t_ha_p90`, `total_tonnes_p50`, `created_at`.
- **Endpoints:**
  - `GET /api/v1/health` — Returns service status and `supported_crops`.
  - `GET /api/v1/forecasts?limit=20` — Lists saved forecast scenarios (newest first).
  - `POST /api/v1/forecast` — Validates bounds, runs P10/P50/P90 inference, persists to SQLite (`201 Created`).
  - `DELETE /api/v1/forecasts/{forecast_id}` — Deletes a saved scenario (`200 OK` or `404 Not Found`).

## Security & Validation

- Pydantic `ForecastRequest` enforces canonical crop allowlisting and finite numeric bounds (`area_ha` `(0, 100000]`, `ndvi_mean` `[0, 1]`, `rainfall_mm` `[0, 5000]`, `gdd_accumulated` `[0, 10000]`, `soil_organic_pct` `[0, 15]`).
- `backend/storage.py` uses parameterized `?` SQLite queries exclusively.
- `CORS_ORIGINS` allowlist replaces wildcard `*` (`http://127.0.0.1:13406,http://localhost:13406` by default).

## Project Structure

```text
harvestpredict/
├── backend/
│   ├── app.py                # FastAPI routes, Pydantic validation & XGBoost training
│   ├── storage.py            # SQLite persistence layer
│   ├── test_app.py           # Pytest API & validation suite
│   └── requirements.txt
├── frontend/
│   ├── e2e/harvestpredict.spec.ts
│   ├── src/
│   │   ├── App.tsx           # Scenario form, KPI cards, comparison table, alerts
│   │   ├── main.tsx
│   │   └── styles.css        # Responsive CSS grid & dark theme
│   ├── package.json
│   └── playwright.config.ts
├── docs/                     # Audit reports & screenshots
└── scripts/check_line_limit.sh
```

## Local Setup, Running & Testing

### Environment Variables
- `HARVESTPREDICT_DB_PATH` — Path to SQLite DB file (defaults to `backend/harvestpredict.db`)
- `CORS_ORIGINS` — Comma-separated allowed frontend origins
- `VITE_API_BASE_URL` — Frontend API base URL (defaults to `http://127.0.0.1:14406`)

### Run Locally

```bash
# 1. Backend
python3 -m venv .venv && .venv/bin/pip install -r backend/requirements.txt
.venv/bin/uvicorn app:app --app-dir backend --host 127.0.0.1 --port 14406

# 2. Frontend (separate terminal)
cd frontend && npm ci && npm run dev
```

### Automated Tests

```bash
.venv/bin/pytest backend/test_app.py -v
cd frontend && npm run build && npx playwright test --reporter=list
bash scripts/check_line_limit.sh
```

## Verified Test Results

- `pytest backend/test_app.py`: **2/2 passed** (`/health`, persistence, `DELETE`/`404`, `Corn > Wheat` crop sensitivity, `422` validation)
- `frontend`: `tsc --noEmit && vite build` clean (`230.43 kB` JS)
- `playwright test`: **1/1 live E2E passed** (submit Corn scenario, reload persistence, `422` alert on `NDVI = 1.5`, delete + empty state, tablet/mobile overflow check, 0 page/console errors)
- `scripts/check_line_limit.sh`: **Passed** (`<= 200` lines/file)

## Known Limitations & Roadmap

- **Limitations:** XGBoost models train at startup on synthetic agronomic equations rather than empirical historical farm datasets; no user authentication or multi-tenancy is implemented; no Docker Compose setup exists.
- **Roadmap:** Add historical CSV/Parquet training pipelines, PostgreSQL support, and authenticated multi-farm workspaces.

## Documentation Index

- [Audit Report](./docs/AUDIT_REPORT.md)
- [Feature Verification Matrix](./docs/FEATURE_VERIFICATION_MATRIX.md)
- [Defect Register](./docs/DEFECT_REGISTER.md)
- [E2E Test Report](./docs/E2E_TEST_REPORT.md)
- [Security Audit](./docs/SECURITY_AUDIT.md)
- [Final Quality Report](./docs/FINAL_QUALITY_REPORT.md)

## Contributing

Create a feature branch from `dev`, keep all files under 200 lines (`bash scripts/check_line_limit.sh`), and ensure Pytest, `npm run build`, and Playwright E2E pass.

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).

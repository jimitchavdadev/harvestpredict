# HarvestPredict (`A06`) — Project Status

- **Branch**: `audit/remediation`
- **Backend (`backend/`)**: FastAPI (`app.py`) + XGBoost true quantile regressors (`P10`/`P50`/`P90` with `reg:quantileerror`) + crop-aware encoding + SQLite persistence (`storage.py`) + Pytest (`test_app.py`).
- **Frontend (`frontend/`)**: React 19 + TypeScript + Vite (`src/App.tsx`, `src/styles.css`) + Playwright E2E (`e2e/harvestpredict.spec.ts`).
- **Verified**:
  - `pytest backend/test_app.py`: 2/2 passed
  - `frontend`: `tsc --noEmit && vite build` clean
  - `playwright test`: 1/1 live full-stack browser E2E passed (desktop, tablet, mobile, persistence, validation error, deletion)
  - `scripts/check_line_limit.sh`: 0 violations

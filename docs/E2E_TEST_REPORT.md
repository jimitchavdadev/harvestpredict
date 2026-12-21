# End-to-End Test Report — HarvestPredict

## Execution Environment
- Backend: Uvicorn running `backend/app.py` on `http://127.0.0.1:14406` with isolated SQLite DB (`HARVESTPREDICT_DB_PATH=/tmp/hp_e2e.db`).
- Frontend: Vite production preview on `http://127.0.0.1:13406`.
- Browser: Playwright headless Chromium (`chromium_headless_shell-1243`).

## Executed Scenarios
1. **Backend Pytest (`backend/test_app.py`)**: 2/2 passed (`/api/v1/health`, `POST /api/v1/forecast`, `GET /api/v1/forecasts`, `DELETE /api/v1/forecasts/{id}`, `404` after delete, `Corn` vs `Wheat` sensitivity, `422` on invalid crop and bounds).
2. **Live Browser Playwright E2E (`frontend/e2e/harvestpredict.spec.ts`)**: 1/1 passed:
   - Navigated to `/` -> selected `Corn`, filled `Area = 40`, `NDVI = 0.82`, submitted -> verified status banner & table row (`Corn`, `40`).
   - Reloaded page -> verified SQLite-backed persistence in table; captured `test-results/harvestpredict-desktop.png`.
   - Submitted invalid `NDVI = 1.5` -> verified `[role="alert"]` error banner rendered from API `422`.
   - Verified zero horizontal overflow at tablet (`768x1024`) and mobile (`375x812`); captured `test-results/harvestpredict-mobile.png`.
   - Deleted row -> reloaded -> verified empty state (`"No scenarios recorded yet."`).
   - Verified 0 uncaught page errors and 0 unexpected console errors.

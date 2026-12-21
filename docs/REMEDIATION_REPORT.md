# Remediation Report — HarvestPredict

## Changes Applied
1. `backend/storage.py` (new): Added SQLite persistence (`forecasts` table) configurable via `HARVESTPREDICT_DB_PATH`.
2. `backend/app.py`: Fixed `P50` regressor to `objective="reg:quantileerror", quantile_alpha=0.5`; encoded `CROP_FACTORS` into model features & validation; added upper bounds, `GET /api/v1/forecasts`, `DELETE /api/v1/forecasts/{id}`, structured logging, and restricted `CORS_ORIGINS`.
3. `backend/requirements.txt`: Removed unused `scikit-learn`.
4. `backend/test_app.py`: Added tests for `/health`, persistence, deletion, `404`, crop sensitivity, and `422` validation.
5. `frontend/src/App.tsx`, `styles.css`, `main.tsx`, `vite-env.d.ts`: Added `VITE_API_BASE_URL`, `<label htmlFor>`, loading/error states, `GET` history load on mount, row delete button, `key={h.id}`, and responsive layout.
6. `frontend/playwright.config.ts`, `frontend/e2e/harvestpredict.spec.ts`: Removed hardcoded local Chromium path and expanded E2E test to verify persistence across reloads, `422` alert, deletion, and mobile/tablet overflow.
7. `README.md`, `PROJECT_STATUS.md`, `TESTING.md`, `docs/*`: Replaced fabricated claims and added complete audit deliverables.

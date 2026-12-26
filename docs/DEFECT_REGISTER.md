# Defect Register — HarvestPredict

| ID | Severity | Affected Feature | Description & Root Cause | Fix Applied | Verification | Status |
|---|---|---|---|---|---|---|
| HP-001 | P1 | ML Quantile P50 | `p50` regressor omitted `objective="reg:quantileerror"` & `quantile_alpha=0.5` (`app.py:32`). | Added `objective="reg:quantileerror", quantile_alpha=0.5`. | `test_app.py` | Fixed |
| HP-002 | P1 | Crop Modeling | `req.crop` was ignored by `_train_models` and `forecast`; any string produced identical yield. | Encoded `CROP_FACTORS` (`Wheat`, `Corn`, `Rice`, `Soybean`, `Barley`) into training/inference & validated `crop`. | `test_app.py` (`corn > wheat`, unknown crop `422`) | Fixed |
| HP-003 | P1 | Persistence | No database; scenarios disappeared on browser refresh. | Added SQLite persistence (`storage.py`) + `GET /api/v1/forecasts` + `DELETE /api/v1/forecasts/{id}`. | `test_app.py` + Playwright `page.reload()` | Fixed |
| HP-004 | P1 | UI Error Handling & A11y | Silent `!res.ok`, missing `try/catch`, missing `<label>`/`id`, `StrictMode` double POST on mount, `key={i}`. | Added `parseErrorDetail`, `role="alert"`, `<label htmlFor>`, loading state, `key={h.id}`, `GET` on mount. | Playwright E2E (`422` alert, reload, delete) | Fixed |
| HP-005 | P2 | Security / CORS / Bounds | Wildcard `allow_origins=["*"]`; unbounded `area_ha`/`rainfall_mm`/`gdd_accumulated`; unused `scikit-learn`. | Configurable `CORS_ORIGINS` env var, upper bounds on fields, removed `scikit-learn` from `requirements.txt`. | `test_app.py` + `app.py` inspection | Fixed |
| HP-006 | P2 | E2E Test & Config | Hardcoded `executablePath` in `playwright.config.ts`; E2E didn't change inputs or check DOM persistence. | Env-configurable Chromium path; comprehensive E2E test + desktop/mobile screenshots. | `npx playwright test` (1/1 passed) | Fixed |
| HP-007 | P1 | Documentation | 14 boilerplate `docs/*.md` files claimed nonexistent PostgreSQL, Docker Compose, `.env`, and user roles. | Rewrote `README.md`, `PROJECT_STATUS.md`, `TESTING.md`, and `docs/*` accurately. | File inspection | Fixed |

# Audit Report — HarvestPredict

## Executive Summary
- **Repository**: `/home/zoro/Roger/Projects/All-Stack/Agriculture/harvestpredict`
- **Branch**: `audit/remediation` (branched from `dev`)
- **Initial Condition**: Stateless single-file FastAPI app training 3 XGBoost models on 500 synthetic rows at import time (`P50` mistakenly used squared-error OLS instead of `quantile_alpha=0.5`; `crop` input was completely ignored), paired with a React SPA with hardcoded `API_URL`, zero error handling, no `<label>`s, React `StrictMode` double-submit on mount, a superficial E2E test, and 14 boilerplate `docs/*.md` files falsely claiming PostgreSQL, Docker Compose, `.env`, and RBAC existed.

## Key Baseline Findings
1. **ML Modeling Bugs (`backend/app.py`)**: `p50` omitted `objective="reg:quantileerror"` / `quantile_alpha=0.5`; `req.crop` was ignored; `area_ha`/`rainfall_mm`/`gdd_accumulated` lacked upper bounds; `total_tonnes_p50` multiplied unrounded `y50`.
2. **Zero Persistence**: Forecasts lived only in React component state (`slice(0, 8)`) and vanished on refresh.
3. **Frontend & A11y Defects (`frontend/src/App.tsx`)**: Unhandled `fetch` rejections and silent `!res.ok` failures, `Number(e.target.value)` preventing empty input clearing, `key={i}` on prepended rows, missing `<label>` elements, missing `vite-env.d.ts`, hardcoded `API_URL`.
4. **Misleading E2E & Hardcoded Path**: `harvestpredict.spec.ts` passed even without button click effect because `useEffect` auto-ran on mount; `playwright.config.ts` hardcoded `/home/zoro/.cache/...`.
5. **Fabricated Docs**: Boilerplate `docs/*.md` claimed PostgreSQL, Docker Compose, `.env`, and user roles.

## Remediation & Final Condition
Fixed ML quantile objective (`quantile_alpha=0.5`) and crop sensitivity, added SQLite persistence (`GET/POST/DELETE`), hardened CORS and input bounds, fixed all UI accessibility/error/state bugs, expanded pytest and Playwright E2E coverage, captured desktop/mobile screenshots in `test-results/`, and aligned all documentation with reality.

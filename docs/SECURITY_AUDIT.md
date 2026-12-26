# Security Audit — HarvestPredict

## Verified Controls
- **Input Validation**: Pydantic `ForecastRequest` enforces finite bounds (`area_ha` `(0, 100000]`, `ndvi_mean` `[0, 1]`, `rainfall_mm` `[0, 5000]`, `gdd_accumulated` `[0, 10000]`, `soil_organic_pct` `[0, 15]`) and canonical crop allowlist (`CROP_FACTORS`).
- **SQL Injection Prevention**: `backend/storage.py` uses parameterized `?` SQLite queries exclusively.
- **CORS Hardening**: Replaced wildcard `allow_origins=["*"]` with `CORS_ORIGINS` env var defaulting to `http://127.0.0.1:13406,http://localhost:13406` and explicit HTTP methods/headers.
- **Error Hygiene**: Generic Pydantic/HTTP responses without stack trace leakage; structured logging via `logging.getLogger("harvestpredict")`.

## Unresolved Risks & Scope Notes
- **No Authentication / Multi-Tenancy**: Forecasts are unauthenticated and shared across all callers in a single SQLite file. Acceptable for a single-user local analytics demo, not multi-tenant production.
- **Synthetic Training Data**: Models train at import time on synthetic agronomic equations (`_train_models`), not real historical field datasets.

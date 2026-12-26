# Business Logic & Workflows — HarvestPredict

1. Submit crop, area, NDVI, rainfall, GDD, and soil organic %.
2. Validate bounds & crop allowlist in Pydantic.
3. Predict monotonic P10/P50/P90 quantiles (`reg:quantileerror`) and persist to SQLite.
4. Reload comparison table from SQLite and optionally delete scenarios.

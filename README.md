# HarvestPredict (`A06`) — Agricultural Yield Forecasting

Full-stack yield forecasting platform pairing a FastAPI + XGBoost quantile regression (`P10`, `P50`, `P90`) API and SQLite persistence with a React 19 + TypeScript + Vite dashboard.

## Capabilities
- **Quantile Yield Forecasting**: Three `XGBRegressor` models with `objective="reg:quantileerror"` (`quantile_alpha=0.1`, `0.5`, `0.9`) incorporating crop encoding (`Wheat`, `Corn`, `Rice`, `Soybean`, `Barley`), NDVI, rainfall, GDD, and soil organic matter.
- **SQLite Persistence**: `GET /api/v1/forecasts`, `POST /api/v1/forecast`, and `DELETE /api/v1/forecasts/{id}` backed by `storage.py` (`HARVESTPREDICT_DB_PATH`).
- **Accessible Responsive UI**: Labeled scenario form, KPI summary cards, persisted comparison table with deletion, inline error alerts, and mobile/tablet responsiveness.

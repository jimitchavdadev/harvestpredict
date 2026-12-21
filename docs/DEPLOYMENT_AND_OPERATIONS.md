# Deployment & Operations — HarvestPredict

Run backend via `uvicorn app:app --app-dir backend --port 14406` and build frontend via `cd frontend && npm run build`. Configure `HARVESTPREDICT_DB_PATH`, `CORS_ORIGINS`, and `VITE_API_BASE_URL` via environment variables.

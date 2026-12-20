# HarvestPredict — Agricultural Yield Forecasting

HarvestPredict (`A06`) forecasts crop yield with P10/P50/P90 uncertainty bands using XGBoost quantile regressors trained on NDVI, rainfall, growing degree days (GDD), and soil organic matter.

## Quick Start

1. Backend (`http://127.0.0.1:14406`):
   ```bash
   python3 -m venv /tmp/harvestpredict-venv
   /tmp/harvestpredict-venv/bin/pip install -r backend/requirements.txt
   cd backend && /tmp/harvestpredict-venv/bin/uvicorn app:app --host 127.0.0.1 --port 14406
   ```
2. Frontend (`http://127.0.0.1:13406`):
   ```bash
   cd frontend && npm install && npm run build && npm run preview
   ```

# System Architecture — HarvestPredict

React 19 + TypeScript + Vite SPA communicates over HTTP JSON with a FastAPI backend (`backend/app.py`) serving three XGBoost quantile regressors and persisting scenario runs to SQLite (`backend/storage.py`). No Docker Compose or PostgreSQL runtime exists.

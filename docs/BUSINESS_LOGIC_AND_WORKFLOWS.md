# Business Logic and Workflows — HarvestPredict: Agricultural Yield Forecasting (A06)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Core Domain Workflows
```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database
    U->>FE: Submit domain action / query
    FE->>API: HTTP Request (JSON)
    API->>API: Validate & compute domain rules
    API->>DB: Persist / Query state
    DB-->>API: Rows / Result
    API-->>FE: JSON Response
    FE-->>U: Updated UI state
```

## 2. Implemented Feature Summary
# HarvestPredict (`A06`) — Project Status

- **Status**: COMPLETED
- **Category**: 5. Agriculture & Food Systems
- **Directory**: `A/harvestpredict`

## Recovered & Added Work

- **Recovered Backend (`backend/`)**: FastAPI + XGBoost quantile regressors (`P10`, `P50`, `P90`) + Pytest (`test_app.py`). Cleaned broken `.venv/` (`695M`) and verified in `/tmp/harvestpredict-venv`.
- **Added Frontend (`frontend/`)**: React 19 + TypeScript + Vite UI with uncertainty band cards, scenario form, comparison table, and Playwright E2E suite.


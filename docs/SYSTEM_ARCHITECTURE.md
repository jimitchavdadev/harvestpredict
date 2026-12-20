# System Architecture — HarvestPredict: Agricultural Yield Forecasting (A06)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Architectural Style
HarvestPredict: Agricultural Yield Forecasting follows a decoupled client-server architecture with a dedicated API backend, persistent datastore(s), and an interactive frontend client.

## 2. High-Level Architecture Diagram
```mermaid
flowchart LR
    User["User / Operator"] --> UI["Frontend Client (@playwright/test, @types/react, @types/react-dom)"]
    UI -->|HTTP / JSON| API["Backend Service (fastapi, httpx, numpy)"]
    API --> DB["Data Store (PostgreSQL / DB)"]
```

## 3. Component Responsibilities
- **Frontend:** Located in `frontend/src/App.tsx`, handles user workflows, forms, and live API state rendering.
- **Backend API:** Exposes REST/HTTP endpoints (2 detected) and executes domain logic.
- **Database & Infrastructure:** Provisioned via `docker-compose.yml` (local services).

## 4. Error Handling & Recovery
- Input validation errors return HTTP `400` / `422` JSON responses.
- Database schema initialization is idempotent on startup or migration execution.

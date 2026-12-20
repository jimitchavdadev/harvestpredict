# Codebase Guide — HarvestPredict: Agricultural Yield Forecasting (A06)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **17**

```text
.gitignore
PROJECT_STATUS.md
README.md
TESTING.md
backend/app.py
backend/requirements.txt
backend/test_app.py
frontend/index.html
frontend/package-lock.json
frontend/package.json
frontend/playwright.config.ts
frontend/tsconfig.json
frontend/vite.config.ts
frontend/e2e/harvestpredict.spec.ts
frontend/src/App.tsx
frontend/src/main.tsx
scripts/check_line_limit.sh
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `frontend/src/App.tsx`
- **Test suites:**
- `backend/test_app.py`
- `frontend/e2e/harvestpredict.spec.ts`

## 3. Dependency Management
- **Backend packages:** fastapi, httpx, numpy, pandas, pytest, scikit-learn, uvicorn, xgboost
- **Frontend packages:** @playwright/test, @types/react, @types/react-dom, @vitejs/plugin-react, react, react-dom, typescript, vite

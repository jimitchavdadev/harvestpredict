# HarvestPredict — Testing Guide

```bash
# Backend unit & API tests
pytest backend/test_app.py -v

# Frontend type-check & production build
cd frontend && npm run build

# Live End-to-End Playwright test (with backend on :14406 and frontend preview on :13406)
cd frontend && npx playwright test --reporter=list
```

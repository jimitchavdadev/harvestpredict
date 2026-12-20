# HarvestPredict — Testing Guide

- Backend Pytest: `cd backend && PYTHONPATH=. /tmp/harvestpredict-venv/bin/pytest -v` (`1 passed`)
- Frontend Build & E2E: `cd frontend && npm run build && npx playwright test --reporter=list` (`1 passed`)

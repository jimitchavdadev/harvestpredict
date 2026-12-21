# API & Integrations — HarvestPredict

- `GET /api/v1/health`
- `GET /api/v1/forecasts?limit=20`
- `POST /api/v1/forecast` -> `201 Created` (returns `422` on validation errors)
- `DELETE /api/v1/forecasts/{id}` -> `200 OK` (returns `404` if absent)

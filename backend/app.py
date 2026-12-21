from contextlib import asynccontextmanager
from datetime import datetime, timezone
import logging
import os

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import pandas as pd
from pydantic import BaseModel, Field, field_validator
import xgboost as xgb

from storage import delete_forecast, init_db, insert_forecast, list_forecasts

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("harvestpredict")

CROP_FACTORS: dict[str, float] = {
    "Wheat": 1.0,
    "Corn": 1.48,
    "Rice": 1.18,
    "Soybean": 0.72,
    "Barley": 0.92,
}
CROP_INDEX = {name: idx for idx, name in enumerate(CROP_FACTORS)}


class ForecastRequest(BaseModel):
    crop: str = Field(default="Wheat", min_length=1, max_length=40)
    area_ha: float = Field(gt=0, le=100000, default=25.0)
    ndvi_mean: float = Field(ge=0.0, le=1.0, default=0.72)
    rainfall_mm: float = Field(ge=0.0, le=5000.0, default=380.0)
    gdd_accumulated: float = Field(ge=0.0, le=10000.0, default=1650.0)
    soil_organic_pct: float = Field(ge=0.0, le=15.0, default=2.8)

    @field_validator("crop")
    @classmethod
    def validate_crop(cls, value: str) -> str:
        cleaned = value.strip()
        canonical = {k.lower(): k for k in CROP_FACTORS}
        if cleaned.lower() not in canonical:
            allowed = ", ".join(CROP_FACTORS.keys())
            raise ValueError(f"Unsupported crop '{value}'. Choose one of: {allowed}")
        return canonical[cleaned.lower()]


def _train_models() -> tuple[xgb.XGBRegressor, xgb.XGBRegressor, xgb.XGBRegressor]:
    rng = np.random.default_rng(7)
    n = 900
    crops = list(CROP_FACTORS.keys())
    crop_idx = rng.integers(0, len(crops), n)
    crop_mult = np.array([CROP_FACTORS[crops[i]] for i in crop_idx])
    ndvi = rng.uniform(0.35, 0.90, n)
    rain = rng.uniform(180, 650, n)
    gdd = rng.uniform(1100, 2200, n)
    som = rng.uniform(1.2, 4.8, n)
    noise = rng.normal(0, 0.42, n) * crop_mult
    base_yield = 1.8 + 4.8 * ndvi + 0.003 * rain + 0.0008 * gdd + 0.25 * som
    y = np.maximum(0.4, base_yield * crop_mult + noise)
    X = pd.DataFrame({
        "crop_code": crop_idx.astype(float),
        "ndvi_mean": ndvi,
        "rainfall_mm": rain,
        "gdd_accumulated": gdd,
        "soil_organic_pct": som,
    })
    common = dict(n_estimators=50, max_depth=4, learning_rate=0.1, objective="reg:quantileerror", random_state=7, n_jobs=1)
    p10 = xgb.XGBRegressor(**common, quantile_alpha=0.1).fit(X, y)
    p50 = xgb.XGBRegressor(**common, quantile_alpha=0.5).fit(X, y)
    p90 = xgb.XGBRegressor(**common, quantile_alpha=0.9).fit(X, y)
    return p10, p50, p90


P10, P50, P90 = _train_models()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="HarvestPredict API", version="1.1.0", lifespan=lifespan)
cors_raw = os.getenv("CORS_ORIGINS", "http://127.0.0.1:13406,http://localhost:13406")
cors_origins = [o.strip() for o in cors_raw.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.get("/api/v1/health")
def health() -> dict:
    return {"status": "ok", "service": "harvestpredict", "supported_crops": list(CROP_FACTORS.keys())}


@app.get("/api/v1/forecasts")
def get_forecasts(limit: int = Query(default=20, ge=1, le=100)) -> list[dict]:
    init_db()
    return list_forecasts(limit=limit)


@app.post("/api/v1/forecast", status_code=201)
def forecast(req: ForecastRequest) -> dict:
    init_db()
    frame = pd.DataFrame([{
        "crop_code": float(CROP_INDEX[req.crop]),
        "ndvi_mean": req.ndvi_mean,
        "rainfall_mm": req.rainfall_mm,
        "gdd_accumulated": req.gdd_accumulated,
        "soil_organic_pct": req.soil_organic_pct,
    }])
    y10 = max(0.4, float(P10.predict(frame)[0]))
    y50 = max(y10, float(P50.predict(frame)[0]))
    y90 = max(y50, float(P90.predict(frame)[0]))
    p10_r, p50_r, p90_r = round(y10, 2), round(y50, 2), round(y90, 2)
    payload = {
        "crop": req.crop,
        "area_ha": round(req.area_ha, 2),
        "ndvi_mean": round(req.ndvi_mean, 3),
        "rainfall_mm": round(req.rainfall_mm, 1),
        "gdd_accumulated": round(req.gdd_accumulated, 1),
        "soil_organic_pct": round(req.soil_organic_pct, 2),
        "yield_t_ha_p10": p10_r,
        "yield_t_ha_p50": p50_r,
        "yield_t_ha_p90": p90_r,
        "total_tonnes_p50": round(p50_r * req.area_ha, 2),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    saved = insert_forecast(payload)
    logger.info("Forecast persisted id=%s crop=%s p50=%s", saved["id"], saved["crop"], saved["yield_t_ha_p50"])
    return saved


@app.delete("/api/v1/forecasts/{forecast_id}")
def remove_forecast(forecast_id: int) -> dict:
    init_db()
    if not delete_forecast(forecast_id):
        raise HTTPException(status_code=404, detail="Forecast scenario not found")
    return {"deleted": True, "id": forecast_id}

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import pandas as pd
from pydantic import BaseModel, Field
import xgboost as xgb

app = FastAPI(title="HarvestPredict API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class ForecastRequest(BaseModel):
    crop: str = "Wheat"
    area_ha: float = Field(gt=0, default=25.0)
    ndvi_mean: float = Field(ge=0.0, le=1.0, default=0.72)
    rainfall_mm: float = Field(ge=0.0, default=380.0)
    gdd_accumulated: float = Field(ge=0.0, default=1650.0)
    soil_organic_pct: float = Field(ge=0.0, le=15.0, default=2.8)


def _train_models() -> tuple[xgb.XGBRegressor, xgb.XGBRegressor, xgb.XGBRegressor]:
    rng = np.random.default_rng(7)
    n = 500
    ndvi = rng.uniform(0.35, 0.90, n)
    rain = rng.uniform(180, 650, n)
    gdd = rng.uniform(1100, 2200, n)
    som = rng.uniform(1.2, 4.8, n)
    noise = rng.normal(0, 0.45, n)
    y = 1.8 + 4.8 * ndvi + 0.003 * rain + 0.0008 * gdd + 0.25 * som + noise
    X = pd.DataFrame({"ndvi_mean": ndvi, "rainfall_mm": rain, "gdd_accumulated": gdd, "soil_organic_pct": som})

    p50 = xgb.XGBRegressor(n_estimators=40, max_depth=4, learning_rate=0.1, random_state=7).fit(X, y)
    p10 = xgb.XGBRegressor(n_estimators=40, max_depth=4, learning_rate=0.1, objective="reg:quantileerror", quantile_alpha=0.1, random_state=7).fit(X, y)
    p90 = xgb.XGBRegressor(n_estimators=40, max_depth=4, learning_rate=0.1, objective="reg:quantileerror", quantile_alpha=0.9, random_state=7).fit(X, y)
    return p10, p50, p90


P10, P50, P90 = _train_models()


@app.get("/api/v1/health")
def health() -> dict:
    return {"status": "ok", "service": "harvestpredict"}


@app.post("/api/v1/forecast")
def forecast(req: ForecastRequest) -> dict:
    frame = pd.DataFrame([{
        "ndvi_mean": req.ndvi_mean,
        "rainfall_mm": req.rainfall_mm,
        "gdd_accumulated": req.gdd_accumulated,
        "soil_organic_pct": req.soil_organic_pct,
    }])
    y10 = max(0.5, float(P10.predict(frame)[0]))
    y50 = max(y10, float(P50.predict(frame)[0]))
    y90 = max(y50, float(P90.predict(frame)[0]))
    return {
        "crop": req.crop,
        "area_ha": req.area_ha,
        "yield_t_ha_p10": round(y10, 2),
        "yield_t_ha_p50": round(y50, 2),
        "yield_t_ha_p90": round(y90, 2),
        "total_tonnes_p50": round(y50 * req.area_ha, 2),
    }

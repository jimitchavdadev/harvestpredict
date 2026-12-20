from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_xgboost_quantile_forecast():
    res = client.post(
        "/api/v1/forecast",
        json={"crop": "Wheat", "area_ha": 20, "ndvi_mean": 0.78, "rainfall_mm": 420, "gdd_accumulated": 1700, "soil_organic_pct": 3.2},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["yield_t_ha_p10"] <= data["yield_t_ha_p50"] <= data["yield_t_ha_p90"]
    assert data["total_tonnes_p50"] > 0

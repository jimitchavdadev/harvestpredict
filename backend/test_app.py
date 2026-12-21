from fastapi.testclient import TestClient
import pytest

import app as harvest_app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("HARVESTPREDICT_DB_PATH", str(tmp_path / "test_harvest.db"))
    with TestClient(harvest_app.app) as c:
        yield c


def test_health_and_quantile_forecast_persistence(client):
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"
    assert "Corn" in health.json()["supported_crops"]

    res = client.post(
        "/api/v1/forecast",
        json={
            "crop": "wheat",
            "area_ha": 20,
            "ndvi_mean": 0.78,
            "rainfall_mm": 420,
            "gdd_accumulated": 1700,
            "soil_organic_pct": 3.2,
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["crop"] == "Wheat"
    assert data["yield_t_ha_p10"] < data["yield_t_ha_p50"] < data["yield_t_ha_p90"]
    assert data["total_tonnes_p50"] == round(data["yield_t_ha_p50"] * 20, 2)

    listed = client.get("/api/v1/forecasts")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["id"] == data["id"]

    deleted = client.delete(f"/api/v1/forecasts/{data['id']}")
    assert deleted.status_code == 200
    assert client.get("/api/v1/forecasts").json() == []
    assert client.delete(f"/api/v1/forecasts/{data['id']}").status_code == 404


def test_crop_feature_sensitivity_and_validation(client):
    base = {"area_ha": 10, "ndvi_mean": 0.75, "rainfall_mm": 400, "gdd_accumulated": 1650, "soil_organic_pct": 3.0}
    wheat = client.post("/api/v1/forecast", json={"crop": "Wheat", **base}).json()
    corn = client.post("/api/v1/forecast", json={"crop": "Corn", **base}).json()
    assert corn["yield_t_ha_p50"] > wheat["yield_t_ha_p50"]

    bad_crop = client.post("/api/v1/forecast", json={"crop": "UnicornCrop", **base})
    assert bad_crop.status_code == 422

    bad_bounds = client.post("/api/v1/forecast", json={"crop": "Wheat", "area_ha": -1, "ndvi_mean": 1.4})
    assert bad_bounds.status_code == 422

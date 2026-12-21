import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator


def get_db_path() -> Path:
    return Path(os.getenv("HARVESTPREDICT_DB_PATH", str(Path(__file__).parent / "harvestpredict.db")))


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path, timeout=10.0)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS forecasts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                crop TEXT NOT NULL,
                area_ha REAL NOT NULL,
                ndvi_mean REAL NOT NULL,
                rainfall_mm REAL NOT NULL,
                gdd_accumulated REAL NOT NULL,
                soil_organic_pct REAL NOT NULL,
                yield_t_ha_p10 REAL NOT NULL,
                yield_t_ha_p50 REAL NOT NULL,
                yield_t_ha_p90 REAL NOT NULL,
                total_tonnes_p50 REAL NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


def insert_forecast(record: dict) -> dict:
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO forecasts (
                crop, area_ha, ndvi_mean, rainfall_mm, gdd_accumulated,
                soil_organic_pct, yield_t_ha_p10, yield_t_ha_p50,
                yield_t_ha_p90, total_tonnes_p50, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["crop"],
                record["area_ha"],
                record["ndvi_mean"],
                record["rainfall_mm"],
                record["gdd_accumulated"],
                record["soil_organic_pct"],
                record["yield_t_ha_p10"],
                record["yield_t_ha_p50"],
                record["yield_t_ha_p90"],
                record["total_tonnes_p50"],
                record["created_at"],
            ),
        )
        row_id = cur.lastrowid
    return {**record, "id": row_id}


def list_forecasts(limit: int = 20) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT * FROM forecasts ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    return [dict(r) for r in rows]


def delete_forecast(forecast_id: int) -> bool:
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM forecasts WHERE id = ?", (forecast_id,))
        return cur.rowcount > 0

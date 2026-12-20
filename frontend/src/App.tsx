import { useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:14406';

interface ForecastResult {
  crop: string;
  area_ha: number;
  yield_t_ha_p10: number;
  yield_t_ha_p50: number;
  yield_t_ha_p90: number;
  total_tonnes_p50: number;
}

export default function App() {
  const [crop, setCrop] = useState('Wheat');
  const [areaHa, setAreaHa] = useState(25);
  const [ndvi, setNdvi] = useState(0.74);
  const [rainfall, setRainfall] = useState(410);
  const [gdd, setGdd] = useState(1680);
  const [soilPct, setSoilPct] = useState(2.9);
  const [history, setHistory] = useState<ForecastResult[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  async function runForecast(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const res = await fetch(`${API_URL}/api/v1/forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop,
        area_ha: Number(areaHa),
        ndvi_mean: Number(ndvi),
        rainfall_mm: Number(rainfall),
        gdd_accumulated: Number(gdd),
        soil_organic_pct: Number(soilPct),
      }),
    });
    if (res.ok) {
      const data: ForecastResult = await res.json();
      setHistory((prev) => [data, ...prev].slice(0, 8));
      setStatusMsg(`Forecast complete for ${data.crop}: P50 ${data.yield_t_ha_p50} t/ha (${data.total_tonnes_p50} t total).`);
    }
  }

  useEffect(() => {
    runForecast();
  }, []);

  const latest = history[0];

  return (
    <main style={{ maxWidth: 1120, margin: '0 auto', padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#84cc16', fontSize: 28 }}>HarvestPredict</h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>
          XGBoost Quantile Yield Forecasting (P10 / P50 / P90 Uncertainty Bands)
        </p>
      </header>

      {statusMsg && (
        <div style={{ padding: 12, background: '#1e293b', borderLeft: '4px solid #84cc16', borderRadius: 6, marginBottom: 16 }}>
          {statusMsg}
        </div>
      )}

      {latest && (
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
          <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>P10 Conservative</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#fbbf24' }}>{latest.yield_t_ha_p10} t/ha</div>
          </div>
          <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>P50 Median Yield</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#84cc16' }}>{latest.yield_t_ha_p50} t/ha</div>
          </div>
          <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>P90 Optimistic</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#38bdf8' }}>{latest.yield_t_ha_p90} t/ha</div>
          </div>
          <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Total Expected Output</div>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{latest.total_tonnes_p50} t</div>
          </div>
        </section>
      )}

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20 }}>
        <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Run Scenario Forecast</h2>
          <form onSubmit={runForecast} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="Crop" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
            <input type="number" step="1" value={areaHa} onChange={(e) => setAreaHa(Number(e.target.value))} placeholder="Area (ha)" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
            <input type="number" step="0.01" value={ndvi} onChange={(e) => setNdvi(Number(e.target.value))} placeholder="NDVI Mean" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
            <input type="number" step="1" value={rainfall} onChange={(e) => setRainfall(Number(e.target.value))} placeholder="Rainfall (mm)" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
            <input type="number" step="10" value={gdd} onChange={(e) => setGdd(Number(e.target.value))} placeholder="GDD" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
            <input type="number" step="0.1" value={soilPct} onChange={(e) => setSoilPct(Number(e.target.value))} placeholder="Soil Organic %" style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
            <button type="submit" style={{ padding: 10, borderRadius: 8, border: 'none', background: '#84cc16', color: '#052e16', fontWeight: 700, cursor: 'pointer' }}>
              Generate Yield Forecast
            </button>
          </form>
        </div>

        <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Scenario Comparison</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid #1f2937' }}>
                <th style={{ padding: 8 }}>Crop</th>
                <th style={{ padding: 8 }}>Area (ha)</th>
                <th style={{ padding: 8 }}>P10 - P90 (t/ha)</th>
                <th style={{ padding: 8 }}>P50 (t/ha)</th>
                <th style={{ padding: 8 }}>Total (t)</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: 8, fontWeight: 600 }}>{h.crop}</td>
                  <td style={{ padding: 8 }}>{h.area_ha}</td>
                  <td style={{ padding: 8 }}>{h.yield_t_ha_p10} - {h.yield_t_ha_p90}</td>
                  <td style={{ padding: 8, color: '#84cc16', fontWeight: 700 }}>{h.yield_t_ha_p50}</td>
                  <td style={{ padding: 8 }}>{h.total_tonnes_p50}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

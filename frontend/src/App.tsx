import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:14406';
const CROPS = ['Wheat', 'Corn', 'Rice', 'Soybean', 'Barley'] as const;

interface ForecastResult {
  id: number;
  crop: string;
  area_ha: number;
  yield_t_ha_p10: number;
  yield_t_ha_p50: number;
  yield_t_ha_p90: number;
  total_tonnes_p50: number;
}

function parseErrorDetail(body: unknown, status: number): string {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((d) => (typeof d?.msg === 'string' ? d.msg : JSON.stringify(d))).join('; ');
    }
  }
  return `Request failed with status ${status}`;
}

export default function App() {
  const [crop, setCrop] = useState<string>('Wheat');
  const [areaHa, setAreaHa] = useState('25');
  const [ndvi, setNdvi] = useState('0.74');
  const [rainfall, setRainfall] = useState('410');
  const [gdd, setGdd] = useState('1680');
  const [soilPct, setSoilPct] = useState('2.9');
  const [history, setHistory] = useState<ForecastResult[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadHistory() {
    try {
      const res = await fetch(`${API_URL}/api/v1/forecasts`);
      if (!res.ok) throw new Error(parseErrorDetail(await res.json().catch(() => null), res.status));
      const rows: ForecastResult[] = await res.json();
      setHistory(rows);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load forecast history');
    }
  }

  useEffect(() => {
    void loadHistory();
  }, []);

  async function runForecast(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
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
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(parseErrorDetail(body, res.status));
      const data = body as ForecastResult;
      setHistory((prev) => [data, ...prev].slice(0, 20));
      setStatusMsg(`Forecast complete for ${data.crop}: P50 ${data.yield_t_ha_p50} t/ha (${data.total_tonnes_p50} t total).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate forecast');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/v1/forecasts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(parseErrorDetail(await res.json().catch(() => null), res.status));
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete scenario');
    }
  }

  const latest = history[0];

  return (
    <main className="hp-shell">
      <header className="hp-header">
        <h1 className="hp-title">HarvestPredict</h1>
        <p className="hp-subtitle">XGBoost Quantile Yield Forecasting (P10 / P50 / P90 Uncertainty Bands)</p>
      </header>
      {errorMsg && <div role="alert" className="hp-error">{errorMsg}</div>}
      {statusMsg && <div role="status" className="hp-banner">{statusMsg}</div>}
      {latest && (
        <section className="hp-kpis" aria-label="Latest forecast metrics">
          <div className="hp-card"><div style={{ color: '#cbd5e1', fontSize: 13 }}>P10 Conservative</div><div style={{ fontSize: 24, fontWeight: 700, color: '#fbbf24' }}>{latest.yield_t_ha_p10} t/ha</div></div>
          <div className="hp-card"><div style={{ color: '#cbd5e1', fontSize: 13 }}>P50 Median Yield</div><div style={{ fontSize: 24, fontWeight: 700, color: '#a3e635' }}>{latest.yield_t_ha_p50} t/ha</div></div>
          <div className="hp-card"><div style={{ color: '#cbd5e1', fontSize: 13 }}>P90 Optimistic</div><div style={{ fontSize: 24, fontWeight: 700, color: '#38bdf8' }}>{latest.yield_t_ha_p90} t/ha</div></div>
          <div className="hp-card"><div style={{ color: '#cbd5e1', fontSize: 13 }}>Total Expected Output</div><div style={{ fontSize: 24, fontWeight: 700 }}>{latest.total_tonnes_p50} t</div></div>
        </section>
      )}
      <section className="hp-grid">
        <div className="hp-card">
          <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Run Scenario Forecast</h2>
          <form onSubmit={runForecast} noValidate className="hp-form">
            <div className="hp-field">
              <label htmlFor="hp-crop" className="hp-label">Crop</label>
              <select id="hp-crop" className="hp-input" value={crop} onChange={(e) => setCrop(e.target.value)}>
                {CROPS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="hp-field"><label htmlFor="hp-area" className="hp-label">Area (ha)</label><input id="hp-area" type="number" step="any" className="hp-input" value={areaHa} onChange={(e) => setAreaHa(e.target.value)} /></div>
            <div className="hp-field"><label htmlFor="hp-ndvi" className="hp-label">NDVI Mean (0 - 1)</label><input id="hp-ndvi" type="number" step="0.01" className="hp-input" value={ndvi} onChange={(e) => setNdvi(e.target.value)} /></div>
            <div className="hp-field"><label htmlFor="hp-rain" className="hp-label">Rainfall (mm)</label><input id="hp-rain" type="number" step="1" className="hp-input" value={rainfall} onChange={(e) => setRainfall(e.target.value)} /></div>
            <div className="hp-field"><label htmlFor="hp-gdd" className="hp-label">GDD Accumulated</label><input id="hp-gdd" type="number" step="10" className="hp-input" value={gdd} onChange={(e) => setGdd(e.target.value)} /></div>
            <div className="hp-field"><label htmlFor="hp-soil" className="hp-label">Soil Organic (%)</label><input id="hp-soil" type="number" step="0.1" className="hp-input" value={soilPct} onChange={(e) => setSoilPct(e.target.value)} /></div>
            <button type="submit" disabled={loading} className="hp-btn">{loading ? 'Generating Forecast...' : 'Generate Yield Forecast'}</button>
          </form>
        </div>
        <div className="hp-card">
          <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Scenario Comparison</h2>
          {history.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>No scenarios recorded yet. Submit parameters to generate and save a forecast.</p>
          ) : (
            <div className="hp-table-wrap">
              <table className="hp-table">
                <thead><tr style={{ textAlign: 'left', color: '#cbd5e1', borderBottom: '1px solid #1f2937' }}><th style={{ padding: 8 }}>Crop</th><th style={{ padding: 8 }}>Area (ha)</th><th style={{ padding: 8 }}>P10 - P90 (t/ha)</th><th style={{ padding: 8 }}>P50 (t/ha)</th><th style={{ padding: 8 }}>Total (t)</th><th style={{ padding: 8 }}>Action</th></tr></thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: 8, fontWeight: 600 }}>{h.crop}</td>
                      <td style={{ padding: 8 }}>{h.area_ha}</td>
                      <td style={{ padding: 8 }}>{h.yield_t_ha_p10} - {h.yield_t_ha_p90}</td>
                      <td style={{ padding: 8, color: '#a3e635', fontWeight: 700 }}>{h.yield_t_ha_p50}</td>
                      <td style={{ padding: 8 }}>{h.total_tonnes_p50}</td>
                      <td style={{ padding: 8 }}><button type="button" className="hp-del-btn" onClick={() => handleDelete(h.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

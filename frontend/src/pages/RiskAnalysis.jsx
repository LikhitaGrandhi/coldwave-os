
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function RiskAnalysis() {
  const [temperature, setTemperature] = useState(5);
  const [wind, setWind] = useState(20);
  const [vulnerability, setVulnerability] = useState(50);

  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadNeighbourhoods() {
      try {
        const data = await api.getNeighbourhoods();
        setNeighbourhoods(data);
      } catch (err) {
        setError("Failed to load neighbourhoods: " + err.message);
      } finally {
        setLoading(false);
      }
    }

    loadNeighbourhoods();
  }, []);

  const risk = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        ((10 - temperature) * 3 +
          wind * 0.8 +
          vulnerability * 0.5) / 2
      )
    )
  );

  const level =
    risk >= 70 ? "High" : risk >= 40 ? "Moderate" : "Low";

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Risk Analysis</h1>
          <p>Monitor neighbourhood cold-wave risk and environmental factors.</p>
        </div>
        <span className="demo-badge">API CONNECTED</span>
      </div>

      <section className="content-card">
        <h2>Neighbourhood Risk Overview</h2>

        {loading && <p>Loading neighbourhood data...</p>}

        {error && <p className="feedback">{error}</p>}

        {!loading && !error && (
          <div className="card-grid">
            {neighbourhoods.map((area) => (
              <div className="content-card" key={area.id}>
                <h2>{area.name}</h2>
                <p>Population: {area.population}</p>
                <p>Temperature: {area.temperature}°C</p>
                <p>Risk Score: {area.risk_score}/100</p>
                <p>
                  Risk Level: <strong>{area.risk_level}</strong>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="content-card">
        <h2>Environmental Risk Simulation</h2>

        <label>Temperature: {temperature}°C</label>
        <input
          type="range"
          min="-10"
          max="15"
          value={temperature}
          onChange={(e) => setTemperature(Number(e.target.value))}
        />

        <label>Wind speed: {wind} km/h</label>
        <input
          type="range"
          min="0"
          max="100"
          value={wind}
          onChange={(e) => setWind(Number(e.target.value))}
        />

        <label>Community vulnerability: {vulnerability}%</label>
        <input
          type="range"
          min="0"
          max="100"
          value={vulnerability}
          onChange={(e) => setVulnerability(Number(e.target.value))}
        />

        <div className="risk-result">
          <p>Illustrative risk score</p>
          <h1>{risk}/100</h1>
          <h2>{level} Risk</h2>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            setTemperature(5);
            setWind(20);
            setVulnerability(50);
          }}
        >
          Reset simulation
        </button>
      </section>

      <p className="disclaimer">
        Neighbourhood risk values are currently sample backend data.
        The slider-based simulation is illustrative, not a validated
        forecasting model.
      </p>
    </div>
  );
}

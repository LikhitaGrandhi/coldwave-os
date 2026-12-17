
import { useState } from "react";

export default function RiskAnalysis() {
  const [temperature, setTemperature] = useState(5);
  const [wind, setWind] = useState(20);
  const [vulnerability, setVulnerability] = useState(50);

  const risk = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        ((10 - temperature) * 3 + wind * 0.8 + vulnerability * 0.5) / 2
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
          <p>Explore how cold-wave factors affect a sample risk score.</p>
        </div>
        <span className="demo-badge">SIMULATION</span>
      </div>

      <section className="content-card">
        <h2>Environmental factors</h2>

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
        This is an illustrative slider-based simulation, not a validated
        forecasting model. Actual risk analysis requires verified weather,
        population and vulnerability data from the backend.
      </p>
    </div>
  );
}

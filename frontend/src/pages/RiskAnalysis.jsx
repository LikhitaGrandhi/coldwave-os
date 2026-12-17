
import { useState } from "react";
import { AlertTriangle, Thermometer, Users, Package } from "lucide-react";

function RiskAnalysis() {
  const [temperature, setTemperature] = useState(5);
  const [vulnerability, setVulnerability] = useState(70);
  const [shortage, setShortage] = useState(60);
  const [exposure, setExposure] = useState(75);

  // Illustrative prototype risk calculation
  const weatherScore = Math.max(
    0,
    Math.min(100, ((15 - temperature) / 20) * 100)
  );

  const riskScore = Math.round(
    weatherScore * 0.30 +
    vulnerability * 0.30 +
    exposure * 0.20 +
    shortage * 0.20
  );

  const riskLevel =
    riskScore >= 75 ? "Critical" :
    riskScore >= 50 ? "High" :
    riskScore >= 30 ? "Moderate" : "Low";

  const riskColor =
    riskLevel === "Critical" ? "#dc2626" :
    riskLevel === "High" ? "#ea580c" :
    riskLevel === "Moderate" ? "#ca8a04" : "#16a34a";

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Risk Analysis</h1>
          <p>Evaluate cold-wave risk using local conditions.</p>
        </div>
        <span className="demo-label">SIMULATION</span>
      </div>

      <div className="risk-analysis-grid">

        <section className="panel">
          <h3>Risk Assessment Inputs</h3>

          <div className="input-group">
            <label>
              <Thermometer size={17} />
              Temperature: {temperature}°C
            </label>
            <input
              type="range"
              min="-5"
              max="20"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
            />
          </div>

          <div className="input-group">
            <label>
              <Users size={17} />
              Vulnerability: {vulnerability}/100
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={vulnerability}
              onChange={(e) => setVulnerability(Number(e.target.value))}
            />
          </div>

          <div className="input-group">
            <label>
              Population exposure: {exposure}/100
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={exposure}
              onChange={(e) => setExposure(Number(e.target.value))}
            />
          </div>

          <div className="input-group">
            <label>
              <Package size={17} />
              Resource shortage: {shortage}/100
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={shortage}
              onChange={(e) => setShortage(Number(e.target.value))}
            />
          </div>

        </section>

        <section className="panel risk-result">
          <h3>Calculated Risk</h3>

          <div
            className="risk-score"
            style={{ color: riskColor }}
          >
            {riskScore}
            <span>/100</span>
          </div>

          <span
            className="risk-badge"
            style={{
              background: `${riskColor}20`,
              color: riskColor
            }}
          >
            {riskLevel} Risk
          </span>

          <div className="risk-progress">
            <div
              style={{
                width: `${riskScore}%`,
                background: riskColor
              }}
            />
          </div>

          <p>
            Risk score recalculates whenever an input changes.
          </p>
        </section>

      </div>

      <section className="panel risk-explanation">
        <div className="panel-heading">
          <AlertTriangle size={20} color={riskColor} />
          <h3>Risk Assessment Summary</h3>
        </div>

        <p>
          The current simulated conditions produce a
          <strong> {riskLevel.toLowerCase()} risk level </strong>
          with a score of {riskScore}/100.
        </p>

        <p>
          This score combines weather severity, population
          vulnerability, population exposure and resource shortage.
        </p>
      </section>

      <p className="data-note">
        Prototype simulation only. The formula and thresholds are
        illustrative and are not medically validated.
      </p>
    </div>
  );
}

export default RiskAnalysis;

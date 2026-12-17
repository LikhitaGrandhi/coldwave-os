
import StatCard from "../components/StatCard";
import { AlertTriangle, MapPin } from "lucide-react";

const neighbourhoods = [
  { name: "North Zone", risk: "Critical", score: 89 },
  { name: "East Zone", risk: "High", score: 76 },
  { name: "Central Zone", risk: "Moderate", score: 54 },
  { name: "South Zone", risk: "Low", score: 28 },
];

function Dashboard() {
  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>City Overview</h1>
          <p>Current cold-wave situation across monitored areas.</p>
        </div>

        <span className="demo-label">DEMO DATA</span>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Monitored Areas"
          value="12"
          subtitle="Neighbourhoods tracked"
          color="blue"
        />

        <StatCard
          title="High Risk Areas"
          value="4"
          subtitle="Require immediate attention"
          color="red"
        />

        <StatCard
          title="Available Shelters"
          value="8"
          subtitle="Out of 10 registered shelters"
          color="green"
        />

        <StatCard
          title="Blankets Available"
          value="1,250"
          subtitle="Across all storage centres"
          color="orange"
        />
      </div>

      <div className="dashboard-grid">

        <section className="panel">
          <div className="panel-heading">
            <h3>Neighbourhood Risk Status</h3>
            <span>Risk score / 100</span>
          </div>

          <div className="risk-table">
            <div className="risk-row table-header">
              <span>Neighbourhood</span>
              <span>Risk score</span>
              <span>Status</span>
            </div>

            {neighbourhoods.map((area) => (
              <div className="risk-row" key={area.name}>
                <span>{area.name}</span>
                <span>{area.score}</span>
                <span>
                  <span className={`risk-badge ${area.risk.toLowerCase()}`}>
                    {area.risk}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel alerts-panel">
          <div className="panel-heading">
            <h3>Recent Alerts</h3>
            <AlertTriangle size={19} color="#d97706" />
          </div>

          <div className="alert-item">
            <AlertTriangle size={18} color="#dc2626" />
            <div>
              <h4>Critical risk detected</h4>
              <p>North Zone needs immediate attention.</p>
            </div>
          </div>

          <div className="alert-item">
            <MapPin size={18} color="#d97706" />
            <div>
              <h4>Shelter capacity warning</h4>
              <p>East Zone shelter is nearing capacity.</p>
            </div>
          </div>

          <div className="alert-item">
            <AlertTriangle size={18} color="#d97706" />
            <div>
              <h4>Resource shortage</h4>
              <p>Additional blankets may be required.</p>
            </div>
          </div>
        </section>

      </div>

      <p className="data-note">
        Note: All displayed values are illustrative sample data for the prototype.
      </p>

    </div>
  );
}

export default Dashboard;

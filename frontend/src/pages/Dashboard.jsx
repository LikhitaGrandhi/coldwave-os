
import { useState, useEffect } from "react";
import { useAppData } from "../context/AppDataContext";
import { api } from "../services/api";

export default function Dashboard() {
  const { globalSearch } = useAppData();

  const [shelters, setShelters] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [shelterData, resourceData] = await Promise.all([
          api.getShelters(),
          api.getResources(),
        ]);

        setShelters(shelterData);
        setResources(resourceData);
      } catch (err) {
        setError(err.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  const totalBeds = shelters.reduce(
    (sum, s) => sum + s.capacity, 0
  );

  const occupiedBeds = shelters.reduce(
    (sum, s) => sum + s.occupied, 0
  );

  const availableBeds = totalBeds - occupiedBeds;

  const lowStock = resources.filter(
    (r) => r.quantity <= r.threshold
  ).length;

  const filteredShelters = shelters.filter((s) =>
    `${s.name} ${s.location}`
      .toLowerCase()
      .includes(globalSearch.toLowerCase())
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Disaster Response Dashboard</h1>
          <p>Overview of shelter capacity and emergency resources.</p>
        </div>
        <span className="demo-badge">API CONNECTED</span>
      </div>

      {error && <p className="feedback">{error}</p>}

      <div className="stats-grid">
        <Stat title="Total Shelter Capacity" value={totalBeds} />
        <Stat title="Occupied Beds" value={occupiedBeds} />
        <Stat title="Available Beds" value={availableBeds} />
        <Stat title="Low Stock Items" value={lowStock} />
      </div>

      <section className="content-card">
        <h2>Shelter Occupancy</h2>

        {shelters.map((shelter) => {
          const percentage = Math.round(
            (shelter.occupied / shelter.capacity) * 100
          );

          return (
            <div className="occupancy-item" key={shelter.id}>
              <div className="between">
                <strong>{shelter.name}</strong>
                <span>{percentage}%</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <small>
                {shelter.occupied} occupied / {shelter.capacity} capacity
              </small>
            </div>
          );
        })}
      </section>

      <section className="content-card">
        <h2>Monitored Shelters</h2>

        {filteredShelters.length === 0 ? (
          <p>No matching shelters found.</p>
        ) : (
          filteredShelters.map((s) => (
            <div className="list-row" key={s.id}>
              <div>
                <strong>{s.name}</strong>
                <small>{s.location}</small>
              </div>
              <span>
                {s.capacity - s.occupied} beds available
              </span>
            </div>
          ))
        )}
      </section>

      <p className="disclaimer">
        Dashboard shelter and resource information is fetched from FastAPI.
        Risk scores, weather conditions and emergency alerts require
        additional backend and live data integration.
      </p>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

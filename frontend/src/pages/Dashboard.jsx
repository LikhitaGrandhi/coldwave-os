
import { useAppData } from "../context/AppDataContext";

export default function Dashboard() {
  const { shelters, resources, globalSearch } = useAppData();

  const totalBeds = shelters.reduce((sum, s) => sum + s.capacity, 0);
  const occupiedBeds = shelters.reduce((sum, s) => sum + s.occupied, 0);
  const availableBeds = totalBeds - occupiedBeds;
  const lowStock = resources.filter((r) => r.quantity <= r.threshold).length;

  const filteredShelters = shelters.filter((s) =>
    `${s.name} ${s.location}`.toLowerCase().includes(globalSearch.toLowerCase())
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Disaster Response Dashboard</h1>
          <p>Overview of shelter capacity and emergency resources.</p>
        </div>
        <span className="demo-badge">DEMO DATA</span>
      </div>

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
              <span>{s.capacity - s.occupied} beds available</span>
            </div>
          ))
        )}
      </section>

      <p className="disclaimer">
        Demo environment: risk scores, weather conditions and emergency alerts
        require backend and live data integration.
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

import { useState } from "react";

const initialShelters = [
  {
    id: 1,
    name: "North Community Centre",
    area: "North Zone",
    capacity: 100,
    occupied: 72,
  },
  {
    id: 2,
    name: "East Relief Shelter",
    area: "East Zone",
    capacity: 80,
    occupied: 80,
  },
  {
    id: 3,
    name: "Central Public Hall",
    area: "Central Zone",
    capacity: 120,
    occupied: 65,
  },
];

function Shelters() {
  const [shelters, setShelters] = useState(initialShelters);

  const updateOccupancy = (id, value) => {
    const occupied = Number(value);

    setShelters((previous) =>
      previous.map((shelter) =>
        shelter.id === id &&
        occupied >= 0 &&
        occupied <= shelter.capacity
          ? { ...shelter, occupied }
          : shelter
      )
    );
  };

  const totalCapacity = shelters.reduce(
    (sum, shelter) => sum + shelter.capacity,
    0
  );

  const totalOccupied = shelters.reduce(
    (sum, shelter) => sum + shelter.occupied,
    0
  );

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Shelter Management</h1>
          <p>Monitor shelter capacity and available beds.</p>
        </div>
        <span className="demo-label">DEMO DATA</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total Shelters</p>
          <h2>{shelters.length}</h2>
        </div>

        <div className="stat-card">
          <p>Total Capacity</p>
          <h2>{totalCapacity}</h2>
        </div>

        <div className="stat-card">
          <p>Occupied Beds</p>
          <h2>{totalOccupied}</h2>
        </div>

        <div className="stat-card">
          <p>Available Beds</p>
          <h2>{totalCapacity - totalOccupied}</h2>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>Registered Shelters</h3>
          <span>{shelters.length} locations</span>
        </div>

        {shelters.map((shelter) => {
          const available = shelter.capacity - shelter.occupied;
          const full = available === 0;

          return (
            <div className="shelter-row" key={shelter.id}>
              <div>
                <h3>{shelter.name}</h3>
                <p>{shelter.area}</p>
              </div>

              <div>
                <p>Capacity</p>
                <strong>{shelter.capacity}</strong>
              </div>

              <div>
                <p>Occupied</p>
                <strong>{shelter.occupied}</strong>
              </div>

              <div>
                <p>Available</p>
                <strong>{available}</strong>
              </div>

              <span className={`risk-badge ${full ? "critical" : "low"}`}>
                {full ? "Full" : "Available"}
              </span>

              <input
                type="number"
                min="0"
                max={shelter.capacity}
                value={shelter.occupied}
                aria-label={`Occupied beds at ${shelter.name}`}
                onChange={(event) =>
                  updateOccupancy(shelter.id, event.target.value)
                }
              />
            </div>
          );
        })}
      </div>

      <p className="data-note">
        Demo records only. Occupancy updates are temporary and will reset
        when the page reloads. Backend integration will make these updates
        persistent.
      </p>
    </div>
  );
}

export default Shelters;
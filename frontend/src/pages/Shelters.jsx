
import { useState } from "react";
import { useAppData } from "../context/AppDataContext";

export default function Shelters() {
  const { shelters, updateShelterOccupancy, globalSearch } = useAppData();
  const [filter, setFilter] = useState("All");
  const [drafts, setDrafts] = useState({});
  const [message, setMessage] = useState("");

  const filtered = shelters.filter((s) => {
    const matchesSearch = `${s.name} ${s.location}`
      .toLowerCase()
      .includes(globalSearch.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Available" && s.occupied < s.capacity) ||
      (filter === "Full" && s.occupied === s.capacity);

    return matchesSearch && matchesFilter;
  });

  function saveOccupancy(shelter) {
    const value = Number(drafts[shelter.id]);

    if (!Number.isInteger(value) || value < 0 || value > shelter.capacity) {
      setMessage(`Enter a whole number between 0 and ${shelter.capacity}.`);
      return;
    }

    const success = updateShelterOccupancy(shelter.id, value);
    setMessage(success ? "Shelter occupancy updated." : "Update failed.");
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Shelter Management</h1>
          <p>Monitor available capacity and occupancy.</p>
        </div>
        <span className="demo-badge">DEMO DATA</span>
      </div>

      <div className="filter-row">
        {["All", "Available", "Full"].map((item) => (
          <button
            key={item}
            className={filter === item ? "filter-button selected" : "filter-button"}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {message && <p className="feedback">{message}</p>}

      <div className="card-grid">
        {filtered.map((s) => (
          <div className="content-card" key={s.id}>
            <h2>{s.name}</h2>
            <p>{s.location}</p>
            <p>Capacity: {s.capacity}</p>
            <p>Occupied: {s.occupied}</p>
            <p>Available: {s.capacity - s.occupied}</p>

            <label>Update occupied beds</label>
            <input
              type="number"
              min="0"
              max={s.capacity}
              value={drafts[s.id] ?? s.occupied}
              onChange={(e) =>
                setDrafts({ ...drafts, [s.id]: e.target.value })
              }
            />

            <button className="primary-button" onClick={() => saveOccupancy(s)}>
              Save occupancy
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && <p>No shelters match your search.</p>}
    </div>
  );
}

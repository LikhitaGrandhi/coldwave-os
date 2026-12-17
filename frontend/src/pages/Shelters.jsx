
import { useEffect, useState } from "react";
import { useAppData } from "../context/AppDataContext";
import { api } from "../services/api";

export default function Shelters() {
  const { globalSearch } = useAppData();

  const [shelters, setShelters] = useState([]);
  const [filter, setFilter] = useState("All");
  const [drafts, setDrafts] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShelters() {
      try {
        const data = await api.getShelters();
        setShelters(data);
      } catch (error) {
        setMessage("Failed to load shelters: " + error.message);
      } finally {
        setLoading(false);
      }
    }

    loadShelters();
  }, []);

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

  async function saveOccupancy(shelter) {
    const value = Number(drafts[shelter.id] ?? shelter.occupied);

    if (!Number.isInteger(value) || value < 0 || value > shelter.capacity) {
      setMessage(`Enter a whole number between 0 and ${shelter.capacity}.`);
      return;
    }

    try {
      const updatedShelter = await api.updateShelterOccupancy(
        shelter.id,
        value
      );

      setShelters((current) =>
        current.map((item) =>
          item.id === shelter.id ? updatedShelter : item
        )
      );

      setDrafts((current) => ({
        ...current,
        [shelter.id]: value,
      }));

      setMessage("Shelter occupancy updated successfully!");
    } catch (error) {
      setMessage("Update failed: " + error.message);
    }
  }

  if (loading) {
    return <p>Loading shelters...</p>;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Shelter Management</h1>
          <p>Monitor available capacity and occupancy.</p>
        </div>
        <span className="demo-badge">API CONNECTED</span>
      </div>

      <div className="filter-row">
        {["All", "Available", "Full"].map((item) => (
          <button
            key={item}
            className={
              filter === item
                ? "filter-button selected"
                : "filter-button"
            }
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
                setDrafts((current) => ({
                  ...current,
                  [s.id]: e.target.value,
                }))
              }
            />

            <button
              className="primary-button"
              onClick={() => saveOccupancy(s)}
            >
              Save occupancy
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p>No shelters match your search.</p>
      )}
    </div>
  );
}


import { useState } from "react";
import { useAppData } from "../context/AppDataContext";

export default function Resources() {
  const { resources, transactions, updateResourceStock, globalSearch } =
    useAppData();

  const [selected, setSelected] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Stock received");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");

  const filtered = resources.filter((r) => {
    const matchesSearch = `${r.name} ${r.category}`
      .toLowerCase()
      .includes(globalSearch.toLowerCase());

    return (
      matchesSearch &&
      (filter === "All" ||
        (filter === "Low Stock" && r.quantity <= r.threshold))
    );
  });

  function submitStock(e) {
    e.preventDefault();

    const change = Number(quantity);

    if (!selected || !Number.isInteger(change) || change <= 0) {
      setMessage("Select an item and enter a positive whole number.");
      return;
    }

    const signedChange = reason === "Stock received" ? change : -change;
    const success = updateResourceStock(Number(selected), signedChange, reason);

    setMessage(
      success
        ? "Inventory successfully updated."
        : "Not enough stock or invalid entry."
    );

    if (success) setQuantity("");
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Resource Management</h1>
          <p>Track emergency inventory and stock movement.</p>
        </div>
        <span className="demo-badge">DEMO DATA</span>
      </div>

      <div className="filter-row">
        {["All", "Low Stock"].map((item) => (
          <button
            key={item}
            className={filter === item ? "filter-button selected" : "filter-button"}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="card-grid">
        {filtered.map((r) => (
          <div className="content-card" key={r.id}>
            <h2>{r.name}</h2>
            <p>{r.category}</p>
            <h2>{r.quantity} units</h2>
            <p>Low-stock threshold: {r.threshold}</p>
            <span className={r.quantity <= r.threshold ? "warning-text" : "success-text"}>
              {r.quantity <= r.threshold ? "Low stock" : "Stock sufficient"}
            </span>
          </div>
        ))}
      </div>

      <section className="content-card">
        <h2>Update Inventory</h2>

        <form onSubmit={submitStock} className="stock-form">
          <label>Resource</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">Select resource</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          <label>Action</label>
          <select value={reason} onChange={(e) => setReason(e.target.value)}>
            <option>Stock received</option>
            <option>Stock distributed</option>
          </select>

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Enter quantity"
          />

          <button className="primary-button">Update stock</button>
        </form>

        {message && <p className="feedback">{message}</p>}
      </section>

      <section className="content-card">
        <h2>Recent Stock Transactions</h2>
        {transactions.length === 0 ? (
          <p>No transactions recorded yet.</p>
        ) : (
          transactions.map((t) => (
            <div className="list-row" key={t.id}>
              <div>
                <strong>{t.resourceName}</strong>
                <small>{t.reason}</small>
              </div>
              <span>{t.change > 0 ? "+" : ""}{t.change}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

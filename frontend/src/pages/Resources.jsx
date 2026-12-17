
import { useState, useEffect } from "react";
import { useAppData } from "../context/AppDataContext";
import { api } from "../services/api";

export default function Resources() {
  const { globalSearch } = useAppData();

  const [resources, setResources] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selected, setSelected] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Stock received");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResources() {
      try {
        const [resourceData, transactionData] = await Promise.all([
          api.getResources(),
          api.getTransactions(),
        ]);

        setResources(resourceData);
        setTransactions(transactionData);
      } catch (err) {
        setError(err.message || "Unable to load resources.");
      } finally {
        setLoading(false);
      }
    }

    loadResources();
  }, []);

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

  async function submitStock(e) {
    e.preventDefault();

    const change = Number(quantity);

    if (!selected || !Number.isInteger(change) || change <= 0) {
      setMessage("Select an item and enter a positive whole number.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const result = await api.updateResourceStock(
        Number(selected),
        change,
        reason
      );

      setResources((previous) =>
        previous.map((r) =>
          r.id === result.resource.id ? result.resource : r
        )
      );

      setTransactions((previous) => [
        result.transaction,
        ...previous,
      ]);

      setMessage("Inventory successfully updated.");
      setQuantity("");
    } catch (err) {
      setError(err.message || "Unable to update inventory.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading resources...</p>;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Resource Management</h1>
          <p>Track emergency inventory and stock movement.</p>
        </div>
        <span className="demo-badge">API CONNECTED</span>
      </div>

      {error && <p className="feedback">{error}</p>}

      <div className="filter-row">
        {["All", "Low Stock"].map((item) => (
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

      <div className="card-grid">
        {filtered.map((r) => (
          <div className="content-card" key={r.id}>
            <h2>{r.name}</h2>
            <p>{r.category}</p>
            <h2>{r.quantity} units</h2>
            <p>Low-stock threshold: {r.threshold}</p>
            <span
              className={
                r.quantity <= r.threshold
                  ? "warning-text"
                  : "success-text"
              }
            >
              {r.quantity <= r.threshold
                ? "Low stock"
                : "Stock sufficient"}
            </span>
          </div>
        ))}
      </div>

      <section className="content-card">
        <h2>Update Inventory</h2>

        <form onSubmit={submitStock} className="stock-form">
          <label>Resource</label>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">Select resource</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <label>Action</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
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

          <button className="primary-button" disabled={saving}>
            {saving ? "Updating..." : "Update stock"}
          </button>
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
              <span>
                {t.change > 0 ? "+" : ""}
                {t.change}
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}


import { useState } from "react";

const initialResources = [
  { id: 1, name: "Blankets", category: "Winter Supplies", quantity: 1250, unit: "pieces" },
  { id: 2, name: "Food Kits", category: "Food", quantity: 450, unit: "kits" },
  { id: 3, name: "Medical Kits", category: "Healthcare", quantity: 180, unit: "kits" },
  { id: 4, name: "Warm Clothing", category: "Winter Supplies", quantity: 320, unit: "pieces" },
];

function Resources() {
  const [resources, setResources] = useState(initialResources);
  const [selectedId, setSelectedId] = useState("1");
  const [amount, setAmount] = useState("");
  const [action, setAction] = useState("add");
  const [message, setMessage] = useState("");

  const updateStock = (event) => {
    event.preventDefault();

    const value = Number(amount);

    if (!Number.isInteger(value) || value <= 0) {
      setMessage("Enter a valid positive whole number.");
      return;
    }

    const selected = resources.find(
      (item) => item.id === Number(selectedId)
    );

    if (action === "use" && value > selected.quantity) {
      setMessage("Insufficient stock. Cannot use more than available.");
      return;
    }

    setResources((previous) =>
      previous.map((item) =>
        item.id === Number(selectedId)
          ? {
              ...item,
              quantity:
                action === "add"
                  ? item.quantity + value
                  : item.quantity - value,
            }
          : item
      )
    );

    setMessage(
      `${value} ${selected.unit} ${action === "add" ? "added to" : "used from"} ${selected.name}.`
    );
    setAmount("");
  };

  const totalItems = resources.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Resource Management</h1>
          <p>Track emergency supplies and inventory levels.</p>
        </div>
        <span className="demo-label">DEMO DATA</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Resource Categories</p>
          <h2>{resources.length}</h2>
        </div>

        <div className="stat-card">
          <p>Total Stock</p>
          <h2>{totalItems.toLocaleString("en-IN")}</h2>
        </div>

        <div className="stat-card">
          <p>Tracked Supplies</p>
          <h2>{resources.length}</h2>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>Current Inventory</h3>
          <span>{resources.length} items</span>
        </div>

        <div className="resource-list">
          {resources.map((item) => (
            <div className="resource-row" key={item.id}>
              <div>
                <h3>{item.name}</h3>
                <p>{item.category}</p>
              </div>

              <strong>
                {item.quantity.toLocaleString("en-IN")} {item.unit}
              </strong>

              <span className={`risk-badge ${
                item.quantity < 200 ? "critical" : "low"
              }`}>
                {item.quantity < 200 ? "Low Stock" : "Available"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel stock-panel">
        <h3>Update Inventory</h3>
        <p>Add newly received stock or record supplies used.</p>

        <form onSubmit={updateStock}>
          <label>Choose resource</label>
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {resources.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <label>Action</label>
          <select
            value={action}
            onChange={(event) => setAction(event.target.value)}
          >
            <option value="add">Add stock received</option>
            <option value="use">Record stock used</option>
          </select>

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Enter quantity"
          />

          <button type="submit">Update Stock</button>
        </form>

        {message && <p className="stock-message">{message}</p>}
      </div>

      <p className="data-note">
        Demo inventory only. Changes are temporary and reset on page reload.
        Backend integration will provide persistent inventory records.
      </p>
    </div>
  );
}

export default Resources;


import { useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext";

export default function AIInsights() {
  const {
    shelters,
    resources,
    reviewedInsights,
    markInsightReviewed,
    globalSearch,
  } = useAppData();

  const [filter, setFilter] = useState("All");

  const insights = useMemo(() => {
    const items = [];

    shelters.forEach((s) => {
      const occupancy = s.occupied / s.capacity;

      if (occupancy >= 1) {
        items.push({
          id: `shelter-${s.id}`,
          priority: "High",
          title: `${s.name} is full`,
          explanation: "No remaining beds are available in this demo record.",
          action: "Review nearby shelter capacity and possible redistribution.",
        });
      } else if (occupancy >= 0.8) {
        items.push({
          id: `shelter-${s.id}`,
          priority: "Moderate",
          title: `${s.name} is nearing capacity`,
          explanation: "More than 80% of the recorded shelter capacity is occupied.",
          action: "Monitor incoming demand and prepare additional capacity.",
        });
      }
    });

    resources.forEach((r) => {
      if (r.quantity <= r.threshold) {
        items.push({
          id: `resource-${r.id}`,
          priority: "High",
          title: `${r.name} stock is low`,
          explanation: `Recorded stock is ${r.quantity}; the threshold is ${r.threshold}.`,
          action: "Review replenishment requirements.",
        });
      }
    });

    return items;
  }, [shelters, resources]);

  const filtered = insights.filter((item) => {
    const matchesSearch = `${item.title} ${item.explanation}`
      .toLowerCase()
      .includes(globalSearch.toLowerCase());

    return (
      matchesSearch &&
      (filter === "All" || item.priority === filter)
    );
  });

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>AI Insights</h1>
          <p>Rule-based observations generated from demo shelter and stock records.</p>
        </div>
        <span className="demo-badge">DEMO RULES</span>
      </div>

      <div className="filter-row">
        {["All", "High", "Moderate"].map((item) => (
          <button
            key={item}
            className={filter === item ? "filter-button selected" : "filter-button"}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.map((item) => (
        <section className="content-card insight-card" key={item.id}>
          <div className="between">
            <h2>{item.title}</h2>
            <span className={item.priority === "High" ? "warning-text" : "success-text"}>
              {item.priority}
            </span>
          </div>

          <p>{item.explanation}</p>
          <p><strong>Suggested action:</strong> {item.action}</p>

          <button
            className="secondary-button"
            disabled={reviewedInsights.includes(item.id)}
            onClick={() => markInsightReviewed(item.id)}
          >
            {reviewedInsights.includes(item.id) ? "Reviewed" : "Mark as reviewed"}
          </button>
        </section>
      ))}

      {filtered.length === 0 && (
        <section className="content-card">
          <p>No matching insights. There are currently no observations for this filter.</p>
        </section>
      )}

      <p className="disclaimer">
        These are deterministic demo rules, not an AI model or emergency
        instructions. Backend intelligence and validated recommendations
        will be integrated later.
      </p>
    </div>
  );
}

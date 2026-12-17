
import { useEffect, useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext";
import { api } from "../services/api";

export default function AIInsights() {
  const {
    reviewedInsights,
    markInsightReviewed,
    globalSearch,
  } = useAppData();

  const [shelters, setShelters] = useState([]);
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch live data from FastAPI
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError("");

        const [shelterData, resourceData] = await Promise.all([
          api.getShelters(),
          api.getResources(),
        ]);

        setShelters(shelterData);
        setResources(resourceData);
      } catch (err) {
        console.error("AI Insights API Error:", err);
        setError(
          err.message || "Unable to load live shelter and resource data."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  // Generate rule-based operational insights
  const insights = useMemo(() => {
    const items = [];

    shelters.forEach((s) => {
      const occupancy =
        s.capacity > 0 ? s.occupied / s.capacity : 0;

      if (occupancy >= 1) {
        items.push({
          id: `shelter-${s.id}`,
          priority: "High",
          title: `${s.name} is full`,
          explanation: "No remaining beds are available.",
          action:
            "Review nearby shelter capacity and possible redistribution.",
        });
      } else if (occupancy >= 0.8) {
        items.push({
          id: `shelter-${s.id}`,
          priority: "Moderate",
          title: `${s.name} is nearing capacity`,
          explanation:
            "More than 80% of the recorded shelter capacity is occupied.",
          action:
            "Monitor incoming demand and prepare additional capacity.",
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

  // Apply search and priority filters
  const filtered = insights.filter((item) => {
    const searchText = `${item.title} ${item.explanation}`.toLowerCase();

    const matchesSearch = searchText.includes(
      (globalSearch || "").toLowerCase()
    );

    return (
      matchesSearch &&
      (filter === "All" || item.priority === filter)
    );
  });

  if (loading) {
    return (
      <div className="content-card">
        <p>Loading AI insights from backend...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-card">
        <p className="warning-text">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>AI Insights</h1>
          <p>
            Operational observations based on live shelter and stock records.
          </p>
        </div>

        <span className="demo-badge">LIVE DATA</span>
      </div>

      <div className="filter-row">
        {["All", "High", "Moderate"].map((item) => (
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

      {filtered.map((item) => (
        <section
          className="content-card insight-card"
          key={item.id}
        >
          <div className="between">
            <h2>{item.title}</h2>

            <span
              className={
                item.priority === "High"
                  ? "warning-text"
                  : "success-text"
              }
            >
              {item.priority}
            </span>
          </div>

          <p>{item.explanation}</p>

          <p>
            <strong>Suggested action:</strong> {item.action}
          </p>

          <button
            className="secondary-button"
            disabled={reviewedInsights.includes(item.id)}
            onClick={() => markInsightReviewed(item.id)}
          >
            {reviewedInsights.includes(item.id)
              ? "Reviewed"
              : "Mark as reviewed"}
          </button>
        </section>
      ))}

      {filtered.length === 0 && (
        <section className="content-card">
          <p>
            No matching insights. There are currently no observations
            for this filter.
          </p>
        </section>
      )}

      <p className="disclaimer">
        Insights are generated using rule-based checks on live
        MySQL-backed shelter and resource data. They are not AI
        predictions or emergency instructions.
      </p>
    </div>
  );
}

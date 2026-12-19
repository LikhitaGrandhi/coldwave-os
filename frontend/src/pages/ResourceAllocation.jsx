
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function ResourceAllocation() {
  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [demands, setDemands] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadNeighbourhoods() {
      try {
        const data = await api.getNeighbourhoods();
        setNeighbourhoods(data);

        const initial = {};
        data.forEach((area) => {
          initial[area.id] = {
            required_blankets: "0",
            existing_blankets: "0",
          };
        });

        setDemands(initial);
      } catch (err) {
        setError("Failed to load neighbourhoods: " + err.message);
      } finally {
        setLoading(false);
      }
    }

    loadNeighbourhoods();
  }, []);

  function updateDemand(id, field, value) {
    setDemands((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        [field]: value,
      },
    }));
  }

  function buildPayload() {
    return {
      neighbourhoods: neighbourhoods.map((area) => ({
        neighbourhood_id: area.id,
        required_blankets: Number(
          demands[area.id]?.required_blankets || 0
        ),
        existing_blankets: Number(
          demands[area.id]?.existing_blankets || 0
        ),
      })),
    };
  }

  function validateInputs() {
    for (const area of neighbourhoods) {
      const required = demands[area.id]?.required_blankets;
      const existing = demands[area.id]?.existing_blankets;

      if (
        required === "" ||
        existing === "" ||
        !Number.isInteger(Number(required)) ||
        !Number.isInteger(Number(existing)) ||
        Number(required) < 0 ||
        Number(existing) < 0
      ) {
        setError(`Enter valid non-negative whole numbers for ${area.name}.`);
        return false;
      }
    }

    return true;
  }

  async function calculateAllocation() {
    setError("");
    setMessage("");

    if (!validateInputs()) return;

    setCalculating(true);

    try {
      const response = await api.calculateAllocation(buildPayload());
      setResult(response);
      setMessage("Resource allocation calculated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setCalculating(false);
    }
  }

  async function reallocateResources() {
    setError("");
    setMessage("");

    if (!validateInputs()) return;

    if (!result) {
      setError("Calculate the initial allocation first.");
      return;
    }

    setCalculating(true);

    try {
      const previousAllocations = {};

      result.allocations.forEach((item) => {
        previousAllocations[item.name] = item.allocated_blankets;
      });

      const response = await api.reallocateAllocation({
        ...buildPayload(),
        previous_allocations: previousAllocations,
      });

      setResult(response);
      setMessage("Resource reallocation completed successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setCalculating(false);
    }
  }

  if (loading) {
    return <div className="content-card">Loading neighbourhoods...</div>;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Resource Allocation</h1>
          <p>Allocate available blankets based on neighbourhood demand and risk.</p>
        </div>
        <span className="demo-badge">API CONNECTED</span>
      </div>

      <div className="content-card">
        <h2>Neighbourhood Demand</h2>
        <p>Enter the required and existing blankets for each neighbourhood.</p>

        {neighbourhoods.map((area) => (
          <div className="list-row" key={area.id}>
            <div>
              <h3>{area.name}</h3>
              <p>
                Population: {area.population} | Temperature: {area.temperature}°C
              </p>
            </div>

            <div className="stock-form">
              <label>
                Required Blankets
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={demands[area.id]?.required_blankets ?? ""}
                  onChange={(e) =>
                    updateDemand(area.id, "required_blankets", e.target.value)
                  }
                />
              </label>

              <label>
                Existing Blankets
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={demands[area.id]?.existing_blankets ?? ""}
                  onChange={(e) =>
                    updateDemand(area.id, "existing_blankets", e.target.value)
                  }
                />
              </label>
            </div>
          </div>
        ))}

        <div className="filter-row">
          <button
            className="primary-button"
            onClick={calculateAllocation}
            disabled={calculating}
          >
            {calculating ? "Calculating..." : "Calculate Allocation"}
          </button>

          <button
            className="secondary-button"
            onClick={reallocateResources}
            disabled={calculating || !result}
          >
            Reallocate Resources
          </button>
        </div>

        {error && <p className="warning-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}
      </div>

      {result && (
        <>
          <div className="card-grid">
            <div className="content-card">
              <p>Total Available</p>
              <h2>{result.total_available}</h2>
              <small>Blankets</small>
            </div>

            <div className="content-card">
              <p>Total Allocated</p>
              <h2>{result.total_allocated}</h2>
              <small>Blankets</small>
            </div>

            <div className="content-card">
              <p>Remaining Stock</p>
              <h2>{result.remaining_stock}</h2>
              <small>Blankets</small>
            </div>
          </div>

          <div className="content-card">
            <h2>Allocation Results</h2>

            {result.allocations.map((item) => (
              <div className="list-row" key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  <p>Risk Score: {item.risk_score}/100</p>
                  <p>
                    Required: {item.required_blankets} | Existing:{" "}
                    {item.existing_blankets}
                  </p>
                  <p>Unmet Demand: {item.unmet_demand}</p>
                  {item.previous_allocation !== undefined && (
                    <p>
                      Previous: {item.previous_allocation} | Change:{" "}
                      {item.allocation_change > 0 ? "+" : ""}
                      {item.allocation_change}
                    </p>
                  )}
                </div>

                <div>
                  <h2>{item.allocated_blankets}</h2>
                  <small>Allocated Blankets</small>
                </div>
              </div>
            ))}
          </div>

          <div className="content-card">
            <h2>Allocation Explanations</h2>

            {result.explanations.map((item, index) => (
              <div className="list-row" key={index}>
                <div>
                  <h3>{item.neighbourhood}</h3>
                  <p>{item.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

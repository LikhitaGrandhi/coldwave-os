
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}

export const api = {
  getDashboard: () => apiRequest("/api/dashboard"),
  getNeighbourhoods: () => apiRequest("/api/neighbourhoods"),
  getRisk: () => apiRequest("/api/risk"),
  getShelters: () => apiRequest("/api/shelters"),
  getResources: () => apiRequest("/api/resources"),

  calculateAllocation: (data) =>
    apiRequest("/api/allocation/calculate", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

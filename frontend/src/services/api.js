
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || `API request failed: ${response.status}`);
  }

  return data;
}

export const api = {
  register: (username, email, password) =>
    apiRequest(
      `/auth/register?username=${encodeURIComponent(username)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      { method: "POST" }
    ),

  login: (email, password) =>
    apiRequest(
      `/auth/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      { method: "POST" }
    ),

  getProfile: (token) =>
    apiRequest("/auth/profile", {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getDashboard: () => apiRequest("/api/dashboard"),
  getNeighbourhoods: () => apiRequest("/api/neighbourhoods/"),
  getRisk: () => apiRequest("/api/risk"),
  getShelters: () => apiRequest("/api/shelters/"),

  getResources: () => apiRequest("/api/resources/"),

  getTransactions: () =>
    apiRequest("/api/resources/transactions"),

  updateResourceStock: (id, quantity, reason) =>
    apiRequest(`/api/resources/${id}/stock`, {
      method: "PUT",
      body: JSON.stringify({ quantity, reason }),
    }),

  updateShelterOccupancy: (id, occupied) =>
  apiRequest(`/api/shelters/${id}/occupancy`, {
    method: "PUT",
    body: JSON.stringify({ occupied }),
  }),

  calculateAllocation: (data) =>
    apiRequest("/api/allocation/calculate", {
      method: "POST",
      body: JSON.stringify(data),
    }),

    reallocateAllocation: (data) =>
    apiRequest("/api/allocation/reallocate", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

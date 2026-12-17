
import { createContext, useContext, useEffect, useState } from "react";

const AppDataContext = createContext(null);

const initialShelters = [
  {
    id: 1,
    name: "Central Relief Shelter",
    location: "Central Zone",
    capacity: 200,
    occupied: 145,
  },
  {
    id: 2,
    name: "North Community Hall",
    location: "North Zone",
    capacity: 150,
    occupied: 150,
  },
  {
    id: 3,
    name: "South Care Centre",
    location: "South Zone",
    capacity: 120,
    occupied: 75,
  },
];

const initialResources = [
  { id: 1, name: "Blankets", category: "Clothing", quantity: 450, threshold: 100 },
  { id: 2, name: "Food Packets", category: "Food", quantity: 300, threshold: 100 },
  { id: 3, name: "First Aid Kits", category: "Medical", quantity: 45, threshold: 50 },
  { id: 4, name: "Heating Units", category: "Equipment", quantity: 25, threshold: 10 },
];

const STORAGE_KEY = "coldwave-os-demo-v1";

function loadSavedData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AppDataProvider({ children }) {
  const [savedData] = useState(loadSavedData);

  const [shelters, setShelters] = useState(
    savedData?.shelters ?? initialShelters
  );

  const [resources, setResources] = useState(
    savedData?.resources ?? initialResources
  );

  const [transactions, setTransactions] = useState(
    savedData?.transactions ?? []
  );

  const [reviewedInsights, setReviewedInsights] = useState(
    savedData?.reviewedInsights ?? []
  );

  const [globalSearch, setGlobalSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        shelters,
        resources,
        transactions,
        reviewedInsights,
      })
    );
  }, [shelters, resources, transactions, reviewedInsights]);

  function updateShelterOccupancy(id, occupied) {
    const shelter = shelters.find((item) => item.id === id);

    if (!shelter || !Number.isInteger(occupied)) return false;
    if (occupied < 0 || occupied > shelter.capacity) return false;

    setShelters((current) =>
      current.map((item) =>
        item.id === id ? { ...item, occupied } : item
      )
    );

    return true;
  }

  function updateResourceStock(id, change, reason = "Stock update") {
    if (!Number.isInteger(change) || change === 0) return false;

    const resource = resources.find((item) => item.id === id);

    if (!resource || resource.quantity + change < 0) return false;

    setResources((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + change }
          : item
      )
    );

    setTransactions((current) => [
      {
        id: Date.now(),
        resourceId: id,
        resourceName: resource.name,
        change,
        reason,
        date: new Date().toISOString(),
      },
      ...current,
    ]);

    return true;
  }

  function markInsightReviewed(id) {
    setReviewedInsights((current) =>
      current.includes(id) ? current : [...current, id]
    );
  }

  function resetDemoData() {
    setShelters(initialShelters);
    setResources(initialResources);
    setTransactions([]);
    setReviewedInsights([]);
    setGlobalSearch("");
  }

  const value = {
    shelters,
    resources,
    transactions,
    reviewedInsights,
    globalSearch,
    setGlobalSearch,
    updateShelterOccupancy,
    updateResourceStock,
    markInsightReviewed,
    resetDemoData,
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }

  return context;
}

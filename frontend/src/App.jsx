
import { useState } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import RiskAnalysis from "./pages/RiskAnalysis";
import Shelters from "./pages/Shelters";
import Resources from "./pages/Resources";
import AIInsights from "./pages/AIInsights";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const pages = {
    Dashboard: Dashboard,
    "Risk Analysis": RiskAnalysis,
    Shelters: Shelters,
    Resources: Resources,
    "AI Insights": AIInsights
  };

  const CurrentPage = pages[activePage];

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <div className="main-content">
        <Navbar />
        <CurrentPage />
      </div>
    </div>
  );
}

export default App;

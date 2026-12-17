
import { useState } from "react";
import { AppDataProvider } from "./context/AppDataContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import RiskAnalysis from "./pages/RiskAnalysis";
import Shelters from "./pages/Shelters";
import Resources from "./pages/Resources";
import AIInsights from "./pages/AIInsights";
import "./App.css";

function AppContent() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const pages = {
    Dashboard: <Dashboard />,
    "Risk Analysis": <RiskAnalysis />,
    Shelters: <Shelters />,
    Resources: <Resources />,
    "AI Insights": <AIInsights />,
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <div className="main-layout">
        <Navbar
          activePage={activePage}
          onMenuClick={() => setMenuOpen(!menuOpen)}
        />
        <main className="page-content">
          {pages[activePage]}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppDataProvider>
      <AppContent />
    </AppDataProvider>
  );
}

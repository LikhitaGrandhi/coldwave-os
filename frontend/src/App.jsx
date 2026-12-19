
import { useEffect, useState } from "react";
import { AppDataProvider } from "./context/AppDataContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import RiskAnalysis from "./pages/RiskAnalysis";
import Shelters from "./pages/Shelters";
import Resources from "./pages/Resources";
import AIInsights from "./pages/AIInsights";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { api } from "./services/api";
import "./App.css";
import ResourceAllocation from "./pages/ResourceAllocation";

function AppContent() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [authPage, setAuthPage] = useState("login");
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check whether a valid login token already exists
  useEffect(() => {
    const checkLogin = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const profile = await api.getProfile(token);
        setUser(profile);
      } catch {
        localStorage.removeItem("access_token");
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkLogin();
  }, []);

  const handleLogin = (data) => {
    setUser(data);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
    setAuthPage("login");
    setActivePage("Dashboard");
  };

  const pages = {
    Dashboard: <Dashboard />,
    "Risk Analysis": <RiskAnalysis />,
    Shelters: <Shelters />,
    Resources: <Resources />,
    "AI Insights": <AIInsights />,
    "Resource Allocation": <ResourceAllocation />,
  };

  if (checkingAuth) {
    return <div className="auth-container">Loading ColdWave OS...</div>;
  }

  if (!user) {
    return authPage === "login" ? (
      <Login
        onLogin={handleLogin}
        onShowRegister={() => setAuthPage("register")}
      />
    ) : (
      <Register onShowLogin={() => setAuthPage("login")} />
    );
  }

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

        <div className="auth-session-bar">
          <span>Welcome, {user.username}!</span>
          <button onClick={handleLogout}>Logout</button>
        </div>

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

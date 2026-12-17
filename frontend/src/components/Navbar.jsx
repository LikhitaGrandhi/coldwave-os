
import { useState } from "react";
import { useAppData } from "../context/AppDataContext";

export default function Navbar({ activePage, onMenuClick }) {
  const { globalSearch, setGlobalSearch, resetDemoData } = useAppData();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={onMenuClick}>☰</button>
        <div>
          <h2>{activePage}</h2>
          <small>Cold-wave response and monitoring</small>
        </div>
      </div>

      <div className="navbar-actions">
        <input
          className="global-search"
          placeholder="Search shelters and resources..."
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
        />

        <div className="popup-wrapper">
          <button
            className="icon-button"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            ♧
          </button>

          {showNotifications && (
            <div className="popup-panel">
              <strong>Notifications</strong>
              <p>Live emergency alerts will appear when the backend is connected.</p>
            </div>
          )}
        </div>

        <div className="popup-wrapper">
          <button
            className="profile-button"
            onClick={() => setShowProfile(!showProfile)}
          >
            LG
          </button>

          {showProfile && (
            <div className="popup-panel">
              <strong>Administrator</strong>
              <p>ColdWave OS demo account</p>
              <button className="secondary-button" onClick={resetDemoData}>
                Reset demo data
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

const menuItems = [
  { name: "Dashboard", icon: "◫" },
  { name: "Risk Analysis", icon: "⚠" },
  { name: "Shelters", icon: "⌂" },
  { name: "Resources", icon: "▤" },
  { name: "Resource Allocation", icon: "⇄" },
  { name: "AI Insights", icon: "✧" },
];

export default function Sidebar({
  activePage,
  setActivePage,
  menuOpen,
  setMenuOpen,
}) {
  function navigate(name) {
    setActivePage(name);
    setMenuOpen(false);
  }

  return (
    <>
      {menuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-icon">❄</span>
          <div>
            <h2>ColdWave OS</h2>
            <small>Disaster Management</small>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => navigate(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Demo environment
        </div>
      </aside>
    </>
  );
}

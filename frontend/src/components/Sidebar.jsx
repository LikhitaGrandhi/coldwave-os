
import {
  LayoutDashboard,
  Map,
  Building2,
  Package,
  Brain,
  Snowflake,
  Settings
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Risk Analysis", icon: Map },
  { name: "Shelters", icon: Building2 },
  { name: "Resources", icon: Package },
  { name: "AI Insights", icon: Brain }
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <Snowflake size={30} color="#38bdf8" />
        <div>
          <h2>ColdWave OS</h2>
          <span>DISASTER COMMAND</span>
        </div>
      </div>

      <p className="menu-title">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              type="button"
              className={`menu-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => onNavigate(item.name)}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <Settings size={19} />
        <span>Settings</span>
      </div>
    </aside>
  );
}

export default Sidebar;

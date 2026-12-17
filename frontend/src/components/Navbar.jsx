
import { Bell, Search, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">

      <div>
        <h2>Emergency Overview</h2>
        <p>Cold-wave monitoring and response centre</p>
      </div>

      <div className="navbar-right">
        <div className="search-box">
          <Search size={18} />
          <span>Search...</span>
        </div>

        <Bell size={21} />

        <UserCircle size={28} />
        <span>Admin</span>
      </div>

    </header>
  );
}

export default Navbar;

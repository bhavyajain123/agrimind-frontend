
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Menu, Search, ChevronDown, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu}>
        <Menu size={21} />
      </button>

      <div className="crumb">
        <span>Workspace</span>
        <b>/</b>
        <strong>Farm overview</strong>
      </div>

      <div className="topbar-actions">
        <button className="search-trigger">
          <Search size={16} />
          <span>Search anything...</span>
          <kbd>⌘ K</kbd>
        </button>

        <button className="icon-btn notification-btn">
          <Bell size={19} />
          <i />
        </button>

        <div className="user-menu">
          <button
            type="button"
            className="user-menu-trigger"
            onClick={() => setDropdownOpen((previous) => !previous)}
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
          >
            <div className="user-avatar">
              {(user?.name || "F").charAt(0).toUpperCase()}
            </div>

            <span>
              <b>{user?.name || "Farmer"}</b>
              <small>{user?.role || "Farmer"}</small>
            </span>

            <ChevronDown size={15} />
          </button>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="dropdown-user-info">
                <b>{user?.name || "Farmer"}</b>
                <small>{user?.email || ""}</small>
              </div>

              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/profile");
                }}
              >
                <UserRound size={16} />
                My Profile
              </button>

              <button
                type="button"
                className="dropdown-item logout-item"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

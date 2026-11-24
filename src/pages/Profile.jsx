
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/common/PageHeader";
import toast from "react-hot-toast";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("You have been logged out successfully.");
    navigate("/login", { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Profile & settings"
        description="Manage your account and AgriMind preferences."
      />

      <section className="panel profile-panel">
        <div className="profile-avatar">
          {(user?.name || "F").charAt(0).toUpperCase()}
        </div>

        <div>
          <h3>{user?.name || "Farmer"}</h3>
          <p>{user?.email || "farmer@example.com"}</p>
          <span className="status-pill">Farm owner</span>
        </div>

        <button
          className="btn btn-outline"
          onClick={() => toast("Connect profile update endpoint to edit details.")}
        >
          Edit profile
        </button>
      </section>

      <section className="panel settings-panel">
        <h3>Preferences</h3>

        <div className="setting-row">
          <div>
            <b>Language</b>
            <small>Choose your preferred assistant language</small>
          </div>
          <select defaultValue="Hindi + English">
            <option>Hindi + English</option>
            <option>English</option>
            <option>Hindi</option>
          </select>
        </div>

        <div className="setting-row">
          <div>
            <b>Notifications</b>
            <small>Farm reminders and weather alerts</small>
          </div>
          <input type="checkbox" defaultChecked />
        </div>

        <div className="setting-row">
          <div>
            <b>Account session</b>
            <small>Sign out of this device</small>
          </div>
          <button
            className="btn btn-outline"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </section>
    </>
  );
}

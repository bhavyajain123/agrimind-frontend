
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { getAllFarms } from "../../services/farm.service";
import {
  LayoutDashboard,
  Sprout,
  ScanLine,
  CloudSun,
  Droplets,
  FlaskConical,
  Leaf,
  Bot,
  Tractor,
  ChartNoAxesCombined,
  History,
  Settings,
  X,
  Sparkles,
  ClipboardList,
  Package,
  Users,
  ShoppingCart,
} from "lucide-react";

import Logo from "./Logo";

const groups = [
  {
    title: "WORKSPACE",
    links: [
      ["/", "Overview", LayoutDashboard],
      ["/crops", "Crop management", Sprout],
      ["/sales", "Crop sales", ChartNoAxesCombined],
      ["/crop-recommendation", "Crop advisor", Sparkles],
      ["/soil", "Soil intelligence", FlaskConical],
      ["/weather", "Weather", CloudSun],
      ["/irrigation", "Smart irrigation", Droplets],
      ["/fertilizer", "Fertilizer plan", Leaf],
      ["/disease", "Disease detection", ScanLine],
    ],
  },
  {
    title: "MORE",
    links: [
      ["/assistant", "AI farm assistant", Bot],
      ["/farms", "My farms", Tractor],
      ["/inventory", "Inventory management", Package],
      ["/analytics", "Analytics", ChartNoAxesCombined],
      ["/activities", "Activity management", ClipboardList],
      ["/history", "Activity history", History],
      ["/profile", "Settings", Settings],
      ["/suppliers", "Supplier management", Users],
      ["/purchases", "Purchase management", ShoppingCart],
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation();
  const [farm, setFarm] = useState(null);

  useEffect(() => {
    let active = true;

    getAllFarms()
      .then((farms) => active && setFarm(farms?.[0] || null))
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname]);

  const place = [farm?.location?.district, farm?.location?.state]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? "show" : ""}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-top">
          <Logo />
          <button
            className="icon-btn mobile-close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <NavLink to="/farms" className="farm-switcher" onClick={onClose}>
          <span className="farm-avatar">🌱</span>
          <span>
            <b>{farm?.farmName || "Add your first farm"}</b>
            <small>{farm ? place || "Location not added" : "Needed for crops and weather"}</small>
          </span>
          <span className="switch-caret">⌄</span>
        </NavLink>

        <nav>
          {groups.map((group) => (
            <div className="nav-group" key={group.title}>
              <p className="nav-label">{group.title}</p>

              {group.links.map(([to, label, Icon]) => (
                <NavLink
                  end={to === "/"}
                  to={to}
                  key={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{label}</span>

                  {label === "Disease detection" && (
                    <i className="nav-dot" />
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <b>Need a hand?</b>
            <p>
              Ask your AI farming assistant for quick guidance.
            </p>
            <NavLink to="/assistant" onClick={onClose}>
              Talk to assistant <span>↗</span>
            </NavLink>
          </div>

          <div className="sidebar-foot">
            <span className="online-dot" />
            All systems operational
            <span>v1.0.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}

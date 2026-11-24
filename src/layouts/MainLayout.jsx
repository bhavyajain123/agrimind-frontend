import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";
export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="app-shell"><Sidebar open={menuOpen} onClose={() => setMenuOpen(false)}/><main className="main-area"><Topbar onMenu={() => setMenuOpen(true)}/><div className="page-wrap"><Outlet/></div></main></div>;
}

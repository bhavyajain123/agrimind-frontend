import { useState } from "react";
import { ArrowUpRight, CloudRain, Droplets, Leaf, Plus, Sprout, ThermometerSun } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/dashboard/StatCard";
import WeatherWidget from "../components/dashboard/WeatherWidget";
import RecommendationCard from "../components/dashboard/RecommendationCard";
import ActivityList from "../components/dashboard/ActivityList";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
export default function Dashboard() {
  const [date] = useState(new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}));
  const { user } = useAuth();
  return <><PageHeader
  eyebrow={date.toUpperCase()}
  title={`Good evening, ${user?.name || "Farmer"} 👋`}
  description="Here's what's happening across your farm today."
  action={
    <button
      className="btn btn-primary"
      onClick={() => toast.success("Farm creation flow is ready to connect.")}
    >
      <Plus size={17} /> Add new farm
    </button>
  }
/>
    <div className="welcome-strip"><div><span className="welcome-spark">✦</span><div><b>Your farm, one step smarter.</b><p>Check your crop health and get AI-powered recommendations for the season.</p></div></div><button onClick={()=>toast("AI assistant integration will be connected to the backend.")}>Explore AI insights <ArrowUpRight size={16}/></button></div>
    <div className="stats-grid"><StatCard label="Total farm area" value="12.5" unit="acres" change="+2.4%" note="vs last season" icon={Sprout}/><StatCard label="Crop health score" value="92" unit="/100" change="+5.8%" note="healthy condition" icon={Leaf} tone="mint"/><StatCard label="Water used" value="1,240" unit="L" change="-8.2%" note="vs last week" icon={Droplets} tone="blue"/><StatCard label="Avg. temperature" value="28" unit="°C" change="Optimal" note="for current crop" icon={ThermometerSun} tone="amber"/></div>
    <div className="dashboard-grid"><div className="dashboard-main"><RecommendationCard/><ActivityList/></div><div className="dashboard-side"><WeatherWidget/><section className="panel alert-panel"><div className="panel-heading"><div><span className="eyebrow">FARM REMINDERS</span><h3>Upcoming tasks</h3></div><span className="count-badge">2</span></div><div className="reminder"><span className="reminder-icon amber-bg"><CloudRain size={17}/></span><div><b>Check rainfall forecast</b><small>Before next irrigation cycle</small></div><span className="reminder-date">Today</span></div><div className="reminder"><span className="reminder-icon blue-bg"><Droplets size={17}/></span><div><b>Inspect soil moisture</b><small>North field · Wheat</small></div><span className="reminder-date">Tomorrow</span></div><button className="reminder-add" onClick={()=>toast.success("Reminder form coming soon.")}>+ Add a reminder</button></section></div></div>
    <div className="dashboard-footer-note"><span className="online-dot"/> AgriMind insights are based on demo data until your farm and live services are connected.</div>
  </>;
}


import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";

import Dashboard from "../pages/Dashboard";
import CropRecommendation from "../pages/CropRecommendation";
import SoilAnalysis from "../pages/SoilAnalysis";
import WeatherMonitoring from "../pages/WeatherMonitoring";
import SmartIrrigation from "../pages/SmartIrrigation";
import FertilizerManagement from "../pages/FertilizerManagement";
import DiseaseDetection from "../pages/DiseaseDetection";
import AIChatbot from "../pages/AIChatbot";
import FarmManagement from "../pages/FarmManagement";
import Analytics from "../pages/Analytics";
import History from "../pages/History";
import Profile from "../pages/Profile";

import Login from "../pages/Login";
import Register from "../pages/Register";
import CropManagement from "../pages/CropManagement";
import ActivityManagement from "../pages/ActivityManagement";
import InventoryManagement from "../pages/InventoryManagement";
import SupplierManagement from "../pages/SupplierManagement";
import PurchaseManagement from "../pages/PurchaseManagement";
import CropSales from "../pages/CropSales";

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Checking your session...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      {}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="/crops" element={<CropManagement />} />
          <Route path="/sales" element={<CropSales />} />

          <Route path="/crop-recommendation" element={<CropRecommendation />} />
          <Route path="/soil" element={<SoilAnalysis />} />
          <Route path="/weather" element={<WeatherMonitoring />} />
          <Route path="/irrigation" element={<SmartIrrigation />} />
          <Route path="/fertilizer" element={<FertilizerManagement />} />
          <Route path="/disease" element={<DiseaseDetection />} />
          <Route path="/assistant" element={<AIChatbot />} />
          <Route path="/farms" element={<FarmManagement />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/activities" element={<ActivityManagement />} />
          <Route path="/history" element={<History />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/inventory" element={<InventoryManagement />} />
          <Route path="/suppliers" element={<SupplierManagement />} />
          <Route path="/purchases" element={<PurchaseManagement />} />
        </Route>
      </Route>

      {}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

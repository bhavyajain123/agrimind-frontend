
import api from "../api/axios.js";

export const getAnalyticsDashboard = async () => {
  const response = await api.get("/analytics/dashboard");

  return response.data.data;
};

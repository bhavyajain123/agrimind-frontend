
import api from "../api/axios.js";

export const getCurrentWeather = async (farmId) => {
  const response = await api.get(`/weather/current/${farmId}`);
  return response.data.data;
};

export const getWeatherForecast = async (farmId) => {
  const response = await api.get(`/weather/forecast/${farmId}`);
  return response.data.data;
};

export const getWeatherAlerts = async (farmId) => {
  const response = await api.get(`/weather/alerts/${farmId}`);
  return response.data.data;
};

export const getWeatherHistory = async (farmId, params) => {
  const response = await api.get(
    `/weather/history/${farmId}`,
    { params }
  );
  return response.data.data;
};

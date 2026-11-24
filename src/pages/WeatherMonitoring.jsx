
import { useEffect, useState } from "react";
import {
  CloudSun,
  Droplets,
  Wind,
  Sun,
  CloudRain,
  RefreshCw,
  MapPin,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import { getAllFarms } from "../services/farm.service";
import {
  getCurrentWeather,
  getWeatherForecast,
  getWeatherAlerts,
} from "../services/weatherService";

import toast from "react-hot-toast";

const getWeatherIcon = (code) => {
  if ([0, 1].includes(code)) return "☀️";
  if ([2, 3].includes(code)) return "⛅";
  if ([45, 48].includes(code)) return "🌫️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  return "🌤️";
};

const formatDay = (date, index) => {
  if (index === 0) return "Today";

  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
  });
};

export default function WeatherMonitoring() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFarms = async () => {
      try {
        setLoading(true);

        const data = await getAllFarms();
        setFarms(data || []);

        if (data?.length) {
          setSelectedFarm(data[0]._id);
        } else {
          setError("No farms found. Please add a farm first.");
        }
      } catch (err) {
        const message =
          err.response?.data?.message || "Unable to load farms.";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    loadFarms();
  }, []);

  const loadWeather = async (farmId, isRefresh = false) => {
    if (!farmId) return;

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [current, forecastData, alertData] = await Promise.all([
        getCurrentWeather(farmId),
        getWeatherForecast(farmId),
        getWeatherAlerts(farmId),
      ]);

      setWeather(current);
      setForecast(forecastData?.forecast || []);
      setAlerts(alertData?.alerts || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to fetch weather. Please try again.";

      setError(message);
      setWeather(null);
      setForecast([]);
      setAlerts([]);

      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (selectedFarm) {
      loadWeather(selectedFarm);
    }
  }, [selectedFarm]);

  const handleRefresh = () => {
    loadWeather(selectedFarm, true);
  };

  return (
    <>
      <PageHeader
        title="Weather monitoring"
        description="Live weather conditions and forecast to help you plan farm activities."
      />

      <div className="panel" style={{ marginBottom: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <MapPin size={18} />

          <select
            value={selectedFarm}
            onChange={(e) => setSelectedFarm(e.target.value)}
            disabled={!farms.length}
            style={{
              flex: 1,
              minWidth: 180,
              padding: 10,
              border: "1px solid #e5ebe1",
              borderRadius: 8,
            }}
          >
            <option value="">Select farm</option>

            {farms.map((farm) => (
              <option key={farm._id} value={farm._id}>
                {farm.farmName}
              </option>
            ))}
          </select>

          <button
            className="btn btn-outline"
            onClick={handleRefresh}
            disabled={!selectedFarm || refreshing || loading}
          >
            <RefreshCw size={15} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {loading && <p>Loading weather information...</p>}

      {!loading && error && (
        <section className="panel">
          <AlertTriangle color="#c58a35" />
          <p>{error}</p>
          <button
            className="btn btn-outline"
            onClick={() => loadWeather(selectedFarm)}
          >
            Try again
          </button>
        </section>
      )}

      {!loading && weather && (
        <>
          <div className="weather-page-grid">
            <section className="panel weather-large">
              <span className="eyebrow">
                CURRENT CONDITIONS · {weather.farmName}
              </span>

              <div className="weather-large-main">
                <div>
                  <div className="weather-temp big">
                    {Math.round(weather.temperature)}°
                    <span>C</span>
                  </div>

                  <h2>{weather.weatherDescription}</h2>

                  <p>
                    Feels like {weather.feelsLike}°C ·{" "}
                    {weather.timezone || "Local time"}
                  </p>
                </div>

                <div className="weather-art large-art">
                  <Sun size={82} />
                  <CloudSun size={65} />
                </div>
              </div>

              <div className="weather-meta">
                <div>
                  <Droplets />
                  <span>
                    <b>{weather.humidity}%</b>
                    <small>Humidity</small>
                  </span>
                </div>

                <div>
                  <Wind />
                  <span>
                    <b>{weather.windSpeed} km/h</b>
                    <small>Wind speed</small>
                  </span>
                </div>

                <div>
                  <CloudRain />
                  <span>
                    <b>{weather.rainfall} mm</b>
                    <small>Rainfall</small>
                  </span>
                </div>
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">7-DAY OUTLOOK</span>
                  <h3>Upcoming forecast</h3>
                </div>
              </div>

              <div className="forecast-list">
                {forecast.map((day, index) => (
                  <div className="forecast-row" key={day.date}>
                    <b>{formatDay(day.date, index)}</b>

                    <span>{getWeatherIcon(day.weatherCode)}</span>

                    <strong>
                      {Math.round(day.temperatureMax)}°
                    </strong>

                    <span className="muted">
                      {Math.round(day.temperatureMin)}°
                    </span>

                    <small>
                      {day.precipitationProbability ?? 0}% rain
                    </small>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="panel" style={{ marginTop: 18 }}>
            <div className="panel-heading">
              <div>
                <span className="eyebrow">WEATHER WARNINGS</span>
                <h3>Weather alerts ({alerts.length})</h3>
              </div>
            </div>

            {alerts.length === 0 ? (
              <p className="muted">
                No weather alerts for the upcoming forecast.
              </p>
            ) : (
              alerts.map((alert, index) => (
                <div
                  key={`${alert.type}-${alert.date}-${index}`}
                  style={{
                    padding: 13,
                    marginBottom: 10,
                    borderRadius: 9,
                    background: "#fbf8f0",
                    border: "1px solid #f0e5c9",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <b>{alert.title}</b>
                    <span className="eyebrow">
                      {alert.severity}
                    </span>
                  </div>

                  <p className="muted">{alert.message}</p>

                  <small>{alert.date}</small>
                </div>
              ))
            )}
          </section>

          <p className="disclaimer">
            Weather data provided by Open-Meteo. Forecasts are estimates
            and may differ from actual farm conditions.
          </p>
        </>
      )}
    </>
  );
}

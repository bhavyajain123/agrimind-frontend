
import { useEffect, useState } from "react";
import { Plus, MapPin, X } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import { getAllFarms, createFarm, updateFarm, deleteFarm, } from "../services/farm.service";
import toast from "react-hot-toast";
const initialForm = {
  farmName: "",
  village: "",
  district: "",
  state: "",
  pincode: "",
  latitude: "",
  longitude: "",
  area: "",
  unit: "acre",
  ownershipType: "owned",
  soilType: "other",
  soilPH: "",
  irrigationSource: "rainfed",
};

export default function FarmManagement() {
  const [farms, setFarms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
const [editingFarm, setEditingFarm] = useState(null);


  const fetchFarms = async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await getAllFarms();
      setFarms(data);
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to fetch farms.";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };


const handleSaveFarm = async (e) => {
  e.preventDefault();

  if (isSubmitting) return;

  const payload = {
    farmName: form.farmName.trim(),
    landArea: {
      value: Number(form.area),
      unit: form.unit,
    },
    ownershipType: form.ownershipType,
    soilType: form.soilType,
    irrigationSource: form.irrigationSource,
  };

const location = {
  village: form.village.trim(),
  district: form.district.trim(),
  state: form.state.trim(),
  pincode: form.pincode.trim(),
};

const hasLatitude = form.latitude.trim() !== "";
const hasLongitude = form.longitude.trim() !== "";

if (hasLatitude !== hasLongitude) {
  toast.error("Please enter both latitude and longitude.");
  return;
}

const filledLocation = Object.fromEntries(
  Object.entries(location).filter(([, value]) => value !== "")
);

if (hasLatitude && hasLongitude) {
  filledLocation.coordinates = {
    latitude: Number(form.latitude),
    longitude: Number(form.longitude),
  };
}

if (Object.keys(filledLocation).length > 0) {
  payload.location = filledLocation;
}

  if (form.soilPH !== "") {
    payload.soilPH = Number(form.soilPH);
  }

  try {
    setIsSubmitting(true);

    if (editingFarm) {
      const updatedFarm = await updateFarm(editingFarm._id, payload);

      setFarms((prev) =>
        prev.map((farm) =>
          farm._id === editingFarm._id ? updatedFarm : farm
        )
      );

      toast.success("Farm updated successfully!");
    } else {
      const newFarm = await createFarm(payload);

      setFarms((prev) => [newFarm, ...prev]);

      toast.success("Farm created successfully!");
    }

    setForm(initialForm);
    setEditingFarm(null);
    setShowForm(false);
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to save farm."
    );
  } finally {
    setIsSubmitting(false);
  }
};


const handleEditFarm = (farm) => {
  setEditingFarm(farm);

  setForm({
    farmName: farm.farmName || "",
    village: farm.location?.village || "",
    district: farm.location?.district || "",
    state: farm.location?.state || "",
    pincode: farm.location?.pincode || "",
    latitude: farm.location?.coordinates?.latitude?.toString() || "",
    longitude: farm.location?.coordinates?.longitude?.toString() || "",
    area: farm.landArea?.value?.toString() || "",
    unit: farm.landArea?.unit || "acre",
    ownershipType: farm.ownershipType || "owned",
    soilType: farm.soilType || "other",
    soilPH: farm.soilPH?.toString() || "",
    irrigationSource: farm.irrigationSource || "rainfed",
  });

  setShowForm(true);
};

const handleDeleteFarm = async (farmId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this farm?"
  );

  if (!confirmed) return;

  try {
    await deleteFarm(farmId);

    setFarms((prev) =>
      prev.filter((farm) => farm._id !== farmId)
    );

    toast.success("Farm deleted successfully!");
  } catch (err) {
    toast.error(
      err.response?.data?.message || "Failed to delete farm."
    );
  }
};
  const getLocation = (location) => {
    if (!location) return "Location not added";

    return (
      [location.district, location.state].filter(Boolean).join(", ") ||
      "Location not added"
    );
  };

  return (
    <>
      <PageHeader
        title="My farms"
        description="Manage your fields, crops and farm locations."
        action={
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            <Plus size={17} /> Add farm
          </button>
        }
      />

      {isLoading && <p>Loading your farms...</p>}

      {!isLoading && error && <p>{error}</p>}

      {!isLoading && !error && farms.length === 0 && (
        <p>No farms found. Add your first farm to get started.</p>
      )}

      {!isLoading && !error && farms.length > 0 && (
        <div className="farm-grid">
          {farms.map((farm) => (
            <div className="panel farm-card" key={farm._id}>
              <div className="farm-card-art">
                🌱
                <span>FARM</span>
              </div>

              <h3>{farm.farmName}</h3>

              <p>
                <MapPin size={14} />
                {getLocation(farm.location)}
              </p>

              <div className="farm-card-stats">
                <div>
                  <small>AREA</small>
                  <b>
                    {farm.landArea?.value} {farm.landArea?.unit}
                  </b>
                </div>

                <div>
                  <small>CURRENT CROP</small>
                  <b>Not set</b>
                </div>
              </div>

              <div style={styles.actions}>
  <button
    type="button"
    className="btn"
    onClick={() => handleEditFarm(farm)}
  >
    Edit
  </button>

  <button
    type="button"
    className="btn"
    onClick={() => handleDeleteFarm(farm._id)}
    style={{ color: "#c44d4d" }}
  >
    Delete
  </button>
</div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={styles.header}>
              <h2>{editingFarm ? "Edit Farm" : "Add New Farm"}</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={styles.closeButton}
                disabled={isSubmitting}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveFarm}>
              <div style={styles.grid}>
                <label style={styles.field}>
                  Farm Name *
                  <input
                    name="farmName"
                    value={form.farmName}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={100}
                    required
                    placeholder="Enter farm name"
                    style={styles.input}
                  />
                </label>

                <label style={styles.field}>
                  Village
                  <input name="village" value={form.village}
                    onChange={handleChange} style={styles.input}
                    placeholder="Village name" />
                </label>

                <label style={styles.field}>
                  District
                  <input name="district" value={form.district}
                    onChange={handleChange} style={styles.input}
                    placeholder="District" />
                </label>

                <label style={styles.field}>
                  State
                  <input name="state" value={form.state}
                    onChange={handleChange} style={styles.input}
                    placeholder="State" />
                </label>


<label style={styles.field}>
  Latitude
  <input
    name="latitude"
    type="number"
    value={form.latitude}
    onChange={handleChange}
    min="-90"
    max="90"
    step="any"
    placeholder="e.g. 28.6139"
    style={styles.input}
  />
</label>

<label style={styles.field}>
  Longitude
  <input
    name="longitude"
    type="number"
    value={form.longitude}
    onChange={handleChange}
    min="-180"
    max="180"
    step="any"
    placeholder="e.g. 77.2090"
    style={styles.input}
  />
</label>

                <label style={styles.field}>
                  Land Area *
                  <input name="area" type="number" value={form.area}
                    onChange={handleChange} min="0.01" max="100000"
                    step="any" required style={styles.input}
                    placeholder="e.g. 12.5" />
                </label>

                <label style={styles.field}>
                  Area Unit
                  <select name="unit" value={form.unit}
                    onChange={handleChange} style={styles.input}>
                    <option value="acre">Acre</option>
                    <option value="hectare">Hectare</option>
                  </select>
                </label>

                <label style={styles.field}>
                  Ownership
                  <select name="ownershipType" value={form.ownershipType}
                    onChange={handleChange} style={styles.input}>
                    <option value="owned">Owned</option>
                    <option value="leased">Leased</option>
                    <option value="shared">Shared</option>
                  </select>
                </label>

                <label style={styles.field}>
                  Soil Type
                  <select name="soilType" value={form.soilType}
                    onChange={handleChange} style={styles.input}>
                    {["alluvial", "black", "red", "laterite", "desert",
                      "mountain", "clayey", "sandy", "loamy", "other"]
                      .map((soil) => (
                        <option key={soil} value={soil}>
                          {soil.charAt(0).toUpperCase() + soil.slice(1)}
                        </option>
                      ))}
                  </select>
                </label>

                <label style={styles.field}>
                  Soil pH
                  <input name="soilPH" type="number" value={form.soilPH}
                    onChange={handleChange} min="0" max="14" step="0.1"
                    style={styles.input} placeholder="e.g. 6.5" />
                </label>

                <label style={styles.field}>
                  Irrigation Source
                  <select name="irrigationSource"
                    value={form.irrigationSource}
                    onChange={handleChange} style={styles.input}>
                    {["rainfed", "borewell", "canal", "river", "pond",
                      "drip", "sprinkler", "other"].map((item) => (
                      <option key={item} value={item}>
                        {item.charAt(0).toUpperCase() + item.slice(1)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div style={styles.actions}>
 <button
  type="button"
  className="btn"
  onClick={() => {
    setShowForm(false);
    setEditingFarm(null);
    setForm(initialForm);
  }}
  disabled={isSubmitting}
>
  Cancel
</button>
              <button
  type="submit"
  className="btn btn-primary"
  disabled={isSubmitting}
>
  {isSubmitting
    ? "Saving..."
    : editingFarm
      ? "Update Farm"
      : "Save Farm"}
</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 1000,
  },
  modal: {
    background: "#fff",
    width: "100%",
    maxWidth: "650px",
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 15px 50px rgba(0,0,0,0.2)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px",
  },
  closeButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    fontSize: "13px",
    fontWeight: 600,
    color: "#52614f",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #dce5d8",
    borderRadius: "8px",
    fontSize: "13px",
    background: "#fff",
    color: "#263b28",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "24px",
  },
};

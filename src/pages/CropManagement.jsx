
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Sprout,
  MapPin,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import { getAllFarms } from "../services/farm.service";
import {
  getAllCrops,
  createCrop,
  updateCrop,
  deleteCrop,
} from "../services/crop.service";

import toast from "react-hot-toast";

const initialForm = {
  cropName: "",
  variety: "",
  season: "kharif",
  sowingDate: "",
  expectedHarvestDate: "",
  cultivatedArea: {
    value: "",
    unit: "acre",
  },
  status: "planned",
  notes: "",
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export default function CropManagement() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState("");
  const [crops, setCrops] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isCropsLoading, setIsCropsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [formData, setFormData] = useState(initialForm);


  useEffect(() => {
    const loadFarms = async () => {
      try {
        const data = await getAllFarms();

        setFarms(data);

        if (data.length > 0) {
          setSelectedFarm(data[0]._id);
        }
      } catch (error) {
        toast.error(
          getErrorMessage(error, "Failed to load farms")
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadFarms();
  }, []);


  useEffect(() => {
    if (!selectedFarm) {
      setCrops([]);
      return;
    }

    let isCurrentRequest = true;

    const loadCrops = async () => {
      setIsCropsLoading(true);
      setCrops([]);

      try {
        const data = await getAllCrops(selectedFarm);

        if (isCurrentRequest) {
          setCrops(data);
        }
      } catch (error) {
        if (isCurrentRequest) {
          toast.error(
            getErrorMessage(error, "Failed to load crops")
          );
        }
      } finally {
        if (isCurrentRequest) {
          setIsCropsLoading(false);
        }
      }
    };

    loadCrops();

    return () => {
      isCurrentRequest = false;
    };
  }, [selectedFarm]);

  const growingCrops = crops.filter(
    (crop) => crop.status === "growing"
  ).length;


  const handleAddCrop = () => {
    setEditingCrop(null);
    setFormData({ ...initialForm });
    setIsModalOpen(true);
  };


  const handleEditCrop = (crop) => {
    setEditingCrop(crop);

    setFormData({
      cropName: crop.cropName || "",
      variety: crop.variety || "",
      season: crop.season,
      sowingDate: crop.sowingDate
        ? new Date(crop.sowingDate).toISOString().slice(0, 10)
        : "",
      expectedHarvestDate: crop.expectedHarvestDate
        ? new Date(crop.expectedHarvestDate).toISOString().slice(0, 10)
        : "",
      cultivatedArea: {
        value: crop.cultivatedArea?.value ?? "",
        unit: crop.cultivatedArea?.unit || "acre",
      },
      status: crop.status || "planned",
      notes: crop.notes || "",
    });

    setIsModalOpen(true);
  };


  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAreaChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      cultivatedArea: {
        ...previous.cultivatedArea,
        [name]: value,
      },
    }));
  };


  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setEditingCrop(null);
    setFormData({ ...initialForm });
  };


  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedFarm) {
      toast.error("Please select a farm first");
      return;
    }

    if (
      new Date(formData.expectedHarvestDate) <=
      new Date(formData.sowingDate)
    ) {
      toast.error(
        "Expected harvest date must be after sowing date"
      );
      return;
    }

    const cultivatedArea = Number(
      formData.cultivatedArea.value
    );

    if (!Number.isFinite(cultivatedArea) || cultivatedArea <= 0) {
      toast.error("Please enter a valid cultivated area");
      return;
    }

    const cropData = {
      cropName: formData.cropName.trim(),
      variety: formData.variety.trim(),
      season: formData.season,
      sowingDate: formData.sowingDate,
      expectedHarvestDate: formData.expectedHarvestDate,
      cultivatedArea: {
        value: cultivatedArea,
        unit: formData.cultivatedArea.unit,
      },
      status: formData.status,
      notes: formData.notes.trim(),
    };

    setIsSaving(true);

    try {
      if (editingCrop) {
        await updateCrop(
          selectedFarm,
          editingCrop._id,
          cropData
        );

        toast.success("Crop updated successfully");
      } else {
        await createCrop(selectedFarm, cropData);

        toast.success("Crop added successfully");
      }

      setIsModalOpen(false);
      setEditingCrop(null);
      setFormData({ ...initialForm });

      const updatedCrops = await getAllCrops(selectedFarm);
      setCrops(updatedCrops);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          editingCrop
            ? "Failed to update crop"
            : "Failed to add crop"
        )
      );
    } finally {
      setIsSaving(false);
    }
  };


  const handleDeleteCrop = async (cropId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this crop?"
    );

    if (!confirmed) return;

    try {
      await deleteCrop(selectedFarm, cropId);

      setCrops((previous) =>
        previous.filter((crop) => crop._id !== cropId)
      );

      toast.success("Crop deleted successfully");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to delete crop")
      );
    }
  };

  return (
    <>
      <PageHeader
        title="Crop Management"
        description="Manage and monitor crops across your farms."
      />

      {isLoading ? (
        <p>Loading farms...</p>
      ) : farms.length === 0 ? (
        <div className="panel" style={{ padding: 24 }}>
          <p>No active farms found. Please add a farm first.</p>
          <Link to="/farms" className="btn btn-primary" style={{ marginTop: 14 }}>
            <Plus size={17} /> Add farm
          </Link>
        </div>
      ) : (
        <>
          {}
          <div
            className="panel"
            style={{
              padding: 20,
              marginBottom: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <label style={{ flex: 1, minWidth: 180 }}>
              Select Farm

              <select
                value={selectedFarm}
                onChange={(event) =>
                  setSelectedFarm(event.target.value)
                }
                style={{
                  display: "block",
                  marginTop: 10,
                  padding: 10,
                  width: "100%",
                  maxWidth: 320,
                }}
              >
                {farms.map((farm) => (
                  <option key={farm._id} value={farm._id}>
                    {farm.farmName}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleAddCrop}
              className="btn btn-primary"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "11px 18px",
                marginTop: 20,
              }}
            >
              <Plus size={18} />
              Add Crop
            </button>
          </div>

          {}
          <div className="farm-grid">
            <div className="panel farm-card">
              <Sprout size={24} />

              <h3>{crops.length}</h3>
              <p>Total Crops</p>
            </div>

            <div className="panel farm-card">
              <MapPin size={24} />

              <h3>{growingCrops}</h3>
              <p>Growing Crops</p>
            </div>
          </div>

          {/* Crop listing */}
          <div style={{ marginTop: 24 }}>
            <h3>My Crops</h3>

            {isCropsLoading ? (
              <p>Loading crops...</p>
            ) : crops.length === 0 ? (
              <div className="panel" style={{ padding: 24 }}>
                <Sprout size={30} />

                <h3>No crops added yet</h3>

                <p>
                  Start managing your farm by adding your first crop.
                </p>

                <button
                  type="button"
                  onClick={handleAddCrop}
                  className="btn btn-primary"
                >
                  <Plus size={16} />
                  Add Your First Crop
                </button>
              </div>
            ) : (
              <div className="farm-grid">
                {crops.map((crop) => (
                  <div className="panel farm-card" key={crop._id}>
                    <div className="farm-card-art">🌱</div>

                    <h3>{crop.cropName}</h3>

                    <p>
                      {crop.variety
                        ? `${crop.variety} • `
                        : ""}
                      {crop.season.toUpperCase()} season
                    </p>

                    <div className="farm-card-stats">
                      <div>
                        <small>STATUS</small>
                        <b>{crop.status}</b>
                      </div>

                      <div>
                        <small>AREA</small>
                        <b>
                          {crop.cultivatedArea.value}{" "}
                          {crop.cultivatedArea.unit}
                        </b>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 10,
                        marginTop: 16,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleEditCrop(crop)}
                        className="btn"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteCrop(crop._id)
                        }
                        className="btn"
                        style={{ color: "#dc2626" }}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {}
      {isModalOpen && (
        <div
          onClick={handleCloseModal}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            className="panel"
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 650,
              maxHeight: "90vh",
              overflowY: "auto",
              padding: 24,
              background: "#fff",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 22,
              }}
            >
              <h2 style={{ margin: 0 }}>
                {editingCrop ? "Edit Crop" : "Add New Crop"}
              </h2>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isSaving}
                aria-label="Close modal"
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 16,
                }}
              >
                <label>
                  Crop Name *
                  <input
                    name="cropName"
                    value={formData.cropName}
                    onChange={handleChange}
                    placeholder="e.g. Wheat"
                    minLength={2}
                    maxLength={100}
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Variety
                  <input
                    name="variety"
                    value={formData.variety}
                    onChange={handleChange}
                    placeholder="e.g. HD 2967"
                    maxLength={100}
                    style={inputStyle}
                  />
                </label>

                <label>
                  Season *
                  <select
                    name="season"
                    value={formData.season}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  >
                    <option value="kharif">Kharif</option>
                    <option value="rabi">Rabi</option>
                    <option value="zaid">Zaid</option>
                    <option value="perennial">Perennial</option>
                  </select>
                </label>

                <label>
                  Crop Status *
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  >
                    <option value="planned">Planned</option>
                    <option value="sown">Sown</option>
                    <option value="growing">Growing</option>
                    <option value="harvested">Harvested</option>
                    <option value="failed">Failed</option>
                  </select>
                </label>

                <label>
                  Sowing Date *
                  <input
                    type="date"
                    name="sowingDate"
                    value={formData.sowingDate}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Expected Harvest Date *
                  <input
                    type="date"
                    name="expectedHarvestDate"
                    value={formData.expectedHarvestDate}
                    onChange={handleChange}
                    min={formData.sowingDate || undefined}
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Cultivated Area *
                  <input
                    type="number"
                    name="value"
                    value={formData.cultivatedArea.value}
                    onChange={handleAreaChange}
                    placeholder="Enter area"
                    min="0.01"
                    max="100000"
                    step="any"
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Area Unit *
                  <select
                    name="unit"
                    value={formData.cultivatedArea.unit}
                    onChange={handleAreaChange}
                    style={inputStyle}
                  >
                    <option value="acre">Acre</option>
                    <option value="hectare">Hectare</option>
                  </select>
                </label>
              </div>

              <label style={{ display: "block", marginTop: 16 }}>
                Notes
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Additional information about this crop..."
                  maxLength={500}
                  rows={3}
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                  }}
                />
              </label>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 12,
                  marginTop: 24,
                }}
              >
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={isSaving}
                  className="btn"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn btn-primary"
                >
                  {isSaving
                    ? "Saving..."
                    : editingCrop
                    ? "Update Crop"
                    : "Save Crop"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  marginTop: 8,
  padding: "11px 12px",
  border: "1px solid #d6e2d4",
  borderRadius: 8,
  font: "inherit",
  background: "#fff",
  color: "#26352a",
};

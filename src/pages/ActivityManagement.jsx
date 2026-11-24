
import { useEffect, useState } from "react";
import {
  Plus,
  Droplets,
  Leaf,
  Bug,
  Sprout,
  Pencil,
  Trash2,
  X,
  ClipboardList,
  IndianRupee,
} from "lucide-react";

import toast from "react-hot-toast";
import PageHeader from "../components/common/PageHeader";

import { getAllFarms } from "../services/farm.service";
import { getAllCrops } from "../services/crop.service";

import {
  getAllActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  getActivityExpenseSummary,
} from "../services/activity.service";

const initialForm = {
  activityType: "fertilizer",
  title: "",
  productName: "",
  activityDate: new Date().toISOString().slice(0, 10),
  quantity: {
    value: "",
    unit: "kg",
  },
  cost: "0",
  notes: "",
};

const activityTypes = [
  { value: "fertilizer", label: "Fertilizer", icon: Leaf },
  { value: "irrigation", label: "Irrigation", icon: Droplets },
  { value: "pesticide", label: "Pesticide", icon: Bug },
  { value: "weeding", label: "Weeding", icon: Sprout },
  { value: "other", label: "Other", icon: ClipboardList },
];

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export default function ActivityManagement() {
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);

  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");

  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isCropsLoading, setIsCropsLoading] = useState(false);
  const [isActivitiesLoading, setIsActivitiesLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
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
        toast.error(getErrorMessage(error, "Failed to load farms"));
      } finally {
        setIsLoading(false);
      }
    };

    loadFarms();
  }, []);


  useEffect(() => {
    if (!selectedFarm) {
      setCrops([]);
      setSelectedCrop("");
      return;
    }

    let isCurrentRequest = true;

    const loadCrops = async () => {
      setIsCropsLoading(true);
      setCrops([]);
      setSelectedCrop("");

      try {
        const data = await getAllCrops(selectedFarm);

        if (!isCurrentRequest) return;

        setCrops(data);

        if (data.length > 0) {
          setSelectedCrop(data[0]._id);
        }
      } catch (error) {
        if (isCurrentRequest) {
          toast.error(getErrorMessage(error, "Failed to load crops"));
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


  useEffect(() => {
    if (!selectedCrop) {
      setActivities([]);
      setSummary(null);
      return;
    }

    let isCurrentRequest = true;

    const loadActivityData = async () => {
      setIsActivitiesLoading(true);
      setActivities([]);
      setSummary(null);

      try {
        const [activityData, summaryData] = await Promise.all([
          getAllActivities(selectedCrop),
          getActivityExpenseSummary(selectedCrop),
        ]);

        if (!isCurrentRequest) return;

        setActivities(activityData);
        setSummary(summaryData);
      } catch (error) {
        if (isCurrentRequest) {
          toast.error(
            getErrorMessage(error, "Failed to load activities")
          );
        }
      } finally {
        if (isCurrentRequest) {
          setIsActivitiesLoading(false);
        }
      }
    };

    loadActivityData();

    return () => {
      isCurrentRequest = false;
    };
  }, [selectedCrop]);

  const refreshActivities = async () => {
    const [activityData, summaryData] = await Promise.all([
      getAllActivities(selectedCrop),
      getActivityExpenseSummary(selectedCrop),
    ]);

    setActivities(activityData);
    setSummary(summaryData);
  };

  const handleAddActivity = () => {
    setEditingActivity(null);
    setFormData({ ...initialForm, quantity: { ...initialForm.quantity } });
    setIsModalOpen(true);
  };

  const handleEditActivity = (activity) => {
    setEditingActivity(activity);

    setFormData({
      activityType: activity.activityType,
      title: activity.title || "",
      productName: activity.productName || "",
      activityDate: activity.activityDate
        ? new Date(activity.activityDate).toISOString().slice(0, 10)
        : "",
      quantity: {
        value: activity.quantity?.value ?? "",
        unit: activity.quantity?.unit || "kg",
      },
      cost: String(activity.cost ?? 0),
      notes: activity.notes || "",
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

  const handleQuantityChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      quantity: {
        ...previous.quantity,
        [name]: value,
      },
    }));
  };

  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setEditingActivity(null);
    setFormData({ ...initialForm });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedCrop) {
      toast.error("Please select a crop");
      return;
    }

    if (new Date(formData.activityDate) > new Date()) {
      toast.error("Activity date cannot be in the future");
      return;
    }

    if (
      ["fertilizer", "pesticide"].includes(formData.activityType) &&
      !formData.productName.trim()
    ) {
      toast.error("Product name is required");
      return;
    }

    if (
      formData.activityType === "irrigation" &&
      (!formData.quantity.value ||
        Number(formData.quantity.value) <= 0)
    ) {
      toast.error("Water quantity is required for irrigation");
      return;
    }

    const quantityProvided =
      formData.quantity.value !== "" &&
      formData.quantity.value !== null;

    const activityData = {
      activityType: formData.activityType,
      title: formData.title.trim(),
      productName: formData.productName.trim(),
      activityDate: formData.activityDate,
      cost: Number(formData.cost),
      notes: formData.notes.trim(),
    };

    if (quantityProvided) {
      activityData.quantity = {
        value: Number(formData.quantity.value),
        unit: formData.quantity.unit,
      };
    }

    if (
      !Number.isFinite(activityData.cost) ||
      activityData.cost < 0
    ) {
      toast.error("Please enter a valid activity cost");
      return;
    }

    if (
      quantityProvided &&
      (!Number.isFinite(activityData.quantity.value) ||
        activityData.quantity.value <= 0)
    ) {
      toast.error("Please enter a valid quantity");
      return;
    }

    setIsSaving(true);

    try {
      if (editingActivity) {
        await updateActivity(
          selectedCrop,
          editingActivity._id,
          activityData
        );

        toast.success("Activity updated successfully");
      } else {
        await createActivity(selectedCrop, activityData);

        toast.success("Activity added successfully");
      }

      setIsModalOpen(false);
      setEditingActivity(null);
      setFormData({ ...initialForm });

      await refreshActivities();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to save activity")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteActivity = async (activityId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      await deleteActivity(selectedCrop, activityId);

      toast.success("Activity deleted successfully");

      await refreshActivities();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to delete activity")
      );
    }
  };

  const getActivityIcon = (type) => {
    const activity = activityTypes.find(
      (item) => item.value === type
    );

    return activity?.icon || ClipboardList;
  };

  return (
    <>
      <PageHeader
        title="Activity Management"
        description="Track farming activities, manage operations and monitor crop expenses."
      />

      {isLoading ? (
        <p>Loading farms...</p>
      ) : farms.length === 0 ? (
        <div className="panel" style={{ padding: 24 }}>
          No active farms found. Please add a farm first.
        </div>
      ) : (
        <>
          {}
          <div
            className="panel"
            style={{
              padding: 20,
              marginBottom: 20,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
            }}
          >
            <label>
              Select Farm
              <select
                value={selectedFarm}
                onChange={(event) =>
                  setSelectedFarm(event.target.value)
                }
                style={inputStyle}
              >
                {farms.map((farm) => (
                  <option key={farm._id} value={farm._id}>
                    {farm.farmName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Select Crop
              <select
                value={selectedCrop}
                onChange={(event) =>
                  setSelectedCrop(event.target.value)
                }
                disabled={isCropsLoading || crops.length === 0}
                style={inputStyle}
              >
                {crops.length === 0 ? (
                  <option value="">No crops available</option>
                ) : (
                  crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.cropName}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          {isCropsLoading ? (
            <p>Loading crops...</p>
          ) : crops.length === 0 ? (
            <div className="panel" style={{ padding: 24 }}>
              <Sprout size={28} />
              <h3>No crops available</h3>
              <p>Add a crop in Crop Management before recording activities.</p>
            </div>
          ) : (
            <>
              {}
              <div className="farm-grid">
                <div className="panel farm-card">
                  <IndianRupee size={24} />
                  <h3>
                    ₹{(summary?.totalExpense ?? 0).toLocaleString("en-IN")}
                  </h3>
                  <p>Total Expenses</p>
                </div>

                <div className="panel farm-card">
                  <ClipboardList size={24} />
                  <h3>{summary?.totalActivities ?? 0}</h3>
                  <p>Total Activities</p>
                </div>
              </div>

              {}
              <div className="panel" style={{ padding: 20, marginTop: 20 }}>
                <h3>Expense Breakdown</h3>

                <div className="farm-grid">
                  {activityTypes.map((type) => {
                    const Icon = type.icon;
                    const item = summary?.byActivityType?.[type.value];

                    return (
                      <div key={type.value}>
                        <Icon size={21} />
                        <h4>{type.label}</h4>
                        <p>
                          ₹{(item?.totalExpense ?? 0).toLocaleString("en-IN")}
                        </p>
                        <small>
                          {item?.activityCount ?? 0} activities
                        </small>
                      </div>
                    );
                  })}
                </div>
              </div>

              {}
              <div style={{ marginTop: 24 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <h3>Activity History</h3>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleAddActivity}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Plus size={17} />
                    Add Activity
                  </button>
                </div>

                {isActivitiesLoading ? (
                  <p>Loading activities...</p>
                ) : activities.length === 0 ? (
                  <div className="panel" style={{ padding: 24 }}>
                    <ClipboardList size={30} />
                    <h3>No activities recorded yet</h3>
                    <p>Start tracking this crop's farming activities.</p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleAddActivity}
                    >
                      <Plus size={16} />
                      Add First Activity
                    </button>
                  </div>
                ) : (
                  <div className="farm-grid">
                    {activities.map((activity) => {
                      const Icon = getActivityIcon(activity.activityType);

                      return (
                        <div
                          className="panel farm-card"
                          key={activity._id}
                        >
                          <Icon size={25} />

                          <h3>{activity.title}</h3>

                          <p>
                            {activity.activityType.toUpperCase()}
                          </p>

                          <div className="farm-card-stats">
                            <div>
                              <small>DATE</small>
                              <b>
                                {new Date(
                                  activity.activityDate
                                ).toLocaleDateString("en-IN")}
                              </b>
                            </div>

                            <div>
                              <small>COST</small>
                              <b>
                                ₹{Number(activity.cost || 0).toLocaleString("en-IN")}
                              </b>
                            </div>
                          </div>

                          {activity.productName && (
                            <p>Product: {activity.productName}</p>
                          )}

                          {activity.quantity && (
                            <p>
                              Quantity: {activity.quantity.value}{" "}
                              {activity.quantity.unit}
                            </p>
                          )}

                          <div
                            style={{
                              display: "flex",
                              gap: 10,
                              marginTop: 14,
                            }}
                          >
                            <button
                              type="button"
                              className="btn"
                              onClick={() =>
                                handleEditActivity(activity)
                              }
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            <button
                              type="button"
                              className="btn"
                              style={{ color: "#dc2626" }}
                              onClick={() =>
                                handleDeleteActivity(activity._id)
                              }
                            >
                              <Trash2 size={15} />
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {}
      {isModalOpen && (
        <div
          onClick={handleCloseModal}
          style={overlayStyle}
        >
          <div
            className="panel"
            onClick={(event) => event.stopPropagation()}
            style={modalStyle}
          >
            <div style={modalHeaderStyle}>
              <h2 style={{ margin: 0 }}>
                {editingActivity ? "Edit Activity" : "Add New Activity"}
              </h2>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isSaving}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={formGridStyle}>
                <label>
                  Activity Type *
                  <select
                    name="activityType"
                    value={formData.activityType}
                    onChange={handleChange}
                    style={inputStyle}
                    required
                  >
                    {activityTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Activity Title *
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Applied NPK fertilizer"
                    minLength={2}
                    maxLength={100}
                    style={inputStyle}
                    required
                  />
                </label>

                {(formData.activityType === "fertilizer" ||
                  formData.activityType === "pesticide") && (
                  <label>
                    Product Name *
                    <input
                      name="productName"
                      value={formData.productName}
                      onChange={handleChange}
                      placeholder="e.g. NPK 19:19:19"
                      maxLength={100}
                      style={inputStyle}
                      required
                    />
                  </label>
                )}

                <label>
                  Activity Date *
                  <input
                    type="date"
                    name="activityDate"
                    value={formData.activityDate}
                    onChange={handleChange}
                    max={new Date().toISOString().slice(0, 10)}
                    style={inputStyle}
                    required
                  />
                </label>

                <label>
                  Quantity
                  <input
                    type="number"
                    name="value"
                    value={formData.quantity.value}
                    onChange={handleQuantityChange}
                    placeholder="Enter quantity"
                    min="0.001"
                    step="any"
                    style={inputStyle}
                    required={formData.activityType === "irrigation"}
                  />
                </label>

                <label>
                  Quantity Unit
                  <select
                    name="unit"
                    value={formData.quantity.unit}
                    onChange={handleQuantityChange}
                    style={inputStyle}
                  >
                    {[
                      "kg",
                      "g",
                      "litre",
                      "ml",
                      "bag",
                      "hour",
                      "minute",
                      "mm",
                    ].map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Activity Cost (₹) *
                  <input
                    type="number"
                    name="cost"
                    value={formData.cost}
                    onChange={handleChange}
                    min="0"
                    max="100000000"
                    step="any"
                    style={inputStyle}
                    required
                  />
                </label>
              </div>

              <label style={{ display: "block", marginTop: 16 }}>
                Notes
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  maxLength={500}
                  placeholder="Additional activity details..."
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </label>

              <div style={modalFooterStyle}>
                <button
                  type="button"
                  className="btn"
                  onClick={handleCloseModal}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSaving}
                >
                  {isSaving
                    ? "Saving..."
                    : editingActivity
                    ? "Update Activity"
                    : "Save Activity"}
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
  background: "#fff",
  color: "#26352a",
  font: "inherit",
};

const overlayStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 1000,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
};

const modalStyle = {
  width: "100%",
  maxWidth: 650,
  maxHeight: "90vh",
  overflowY: "auto",
  padding: 24,
  background: "#fff",
};

const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 22,
};

const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 16,
};

const modalFooterStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 12,
  marginTop: 24,
};

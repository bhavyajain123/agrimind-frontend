
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  TrendingUp,
  IndianRupee,
  Package,
  Plus,
  RefreshCw,
  CalendarDays,
  User,
  Sprout,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "../components/common/PageHeader";
import { getAllFarms } from "../services/farm.service";
import { getAllCrops } from "../services/crop.service";
import {
  createCropSale,
  getCropSales,
} from "../services/crop-sale.service";

const initialForm = {
  buyerName: "",
  quantity: "",
  unit: "kg",
  pricePerUnit: "",
  saleDate: new Date().toISOString().split("T")[0],
  notes: "",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function CropSales() {
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);
  const [sales, setSales] = useState([]);

  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");

  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [loadingCrops, setLoadingCrops] = useState(false);
  const [loadingSales, setLoadingSales] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);


  useEffect(() => {
    let cancelled = false;

    const loadFarms = async () => {
      try {
        setLoading(true);

        const data = await getAllFarms();

        if (cancelled) return;

        const activeFarms = Array.isArray(data) ? data : [];

        setFarms(activeFarms);

        if (activeFarms.length > 0) {
          setSelectedFarm(String(activeFarms[0]._id));
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error.response?.data?.message || "Failed to load farms"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadFarms();

    return () => {
      cancelled = true;
    };
  }, []);


  useEffect(() => {
    let cancelled = false;

    const loadFarmCrops = async () => {
      setCrops([]);
      setSelectedCrop("");
      setSales([]);

      if (!selectedFarm) return;

      try {
        setLoadingCrops(true);

        const data = await getAllCrops(selectedFarm);

        if (cancelled) return;

        const activeCrops = Array.isArray(data) ? data : [];

        setCrops(activeCrops);

        if (activeCrops.length > 0) {
          setSelectedCrop(String(activeCrops[0]._id));
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error.response?.data?.message || "Failed to load crops"
          );
        }
      } finally {
        if (!cancelled) setLoadingCrops(false);
      }
    };

    loadFarmCrops();

    return () => {
      cancelled = true;
    };
  }, [selectedFarm]);


  const loadSales = async (cropId) => {
    if (!cropId) {
      setSales([]);
      return;
    }

    try {
      setLoadingSales(true);

      const data = await getCropSales(cropId);

      setSales(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load sales history"
      );
    } finally {
      setLoadingSales(false);
    }
  };

  useEffect(() => {
    loadSales(selectedCrop);
  }, [selectedCrop]);

  const selectedCropData = useMemo(
    () => crops.find((crop) => String(crop._id) === selectedCrop),
    [crops, selectedCrop]
  );


  const totalAmount = useMemo(() => {
    const quantity = Number(form.quantity) || 0;
    const price = Number(form.pricePerUnit) || 0;

    return Number((quantity * price).toFixed(2));
  }, [form.quantity, form.pricePerUnit]);


  const summary = useMemo(() => {
    const totalSales = sales.length;

    const totalQuantity = sales.reduce(
      (sum, sale) => sum + (Number(sale.quantity) || 0),
      0
    );

    const totalRevenue = sales.reduce(
      (sum, sale) => sum + (Number(sale.totalAmount) || 0),
      0
    );

    return {
      totalSales,
      totalQuantity,
      totalRevenue,
    };
  }, [sales]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateSale = async (event) => {
    event.preventDefault();

    if (!selectedCrop) {
      toast.error("Please select a crop first");
      return;
    }

    if (!form.buyerName.trim()) {
      toast.error("Please enter buyer name");
      return;
    }

    if (Number(form.quantity) <= 0) {
      toast.error("Quantity must be greater than zero");
      return;
    }

    if (Number(form.pricePerUnit) < 0 || form.pricePerUnit === "") {
      toast.error("Please enter a valid price");
      return;
    }

    try {
      setSubmitting(true);

      const saleData = {
        crop: selectedCrop,
        buyerName: form.buyerName.trim(),
        quantity: Number(form.quantity),
        unit: form.unit,
        pricePerUnit: Number(form.pricePerUnit),
        notes: form.notes.trim(),
      };

      if (form.saleDate) {
        saleData.saleDate = new Date(
          `${form.saleDate}T12:00:00`
        ).toISOString();
      }

      await createCropSale(saleData);

      toast.success("Crop sale recorded successfully!");

      setForm(initialForm);
      setShowForm(false);

      await loadSales(selectedCrop);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to record crop sale"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = () => {
    if (selectedCrop) {
      loadSales(selectedCrop);
    }
  };

  if (loading) {
    return (
      <div className="inventory-page">
        <div className="inventory-empty">
          <RefreshCw className="animate-spin" size={24} />
          <p>Loading crop sales...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inventory-page sales-page">
      <PageHeader
        title="Crop Sales Management"
        subtitle="Record your harvest sales and track your crop revenue."
      />

      {}
      <div className="inventory-filters sales-filters">
        <div className="inventory-search">
          <Sprout size={18} />
          <select
            value={selectedFarm}
            onChange={(event) => setSelectedFarm(event.target.value)}
          >
            <option value="">Select Farm</option>
            {farms.map((farm) => (
              <option key={farm._id} value={farm._id}>
                {farm.farmName}
              </option>
            ))}
          </select>
        </div>

        <div className="inventory-search">
          <Package size={18} />
          <select
            value={selectedCrop}
            onChange={(event) => setSelectedCrop(event.target.value)}
            disabled={!crops.length || loadingCrops}
          >
            <option value="">
              {loadingCrops ? "Loading crops..." : "Select Crop"}
            </option>

            {crops.map((crop) => (
              <option key={crop._id} value={crop._id}>
                {crop.cropName}
                {crop.variety ? ` (${crop.variety})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!farms.length ? (
        <div className="inventory-empty">
          <Sprout size={40} />
          <h3>No farms found</h3>
          <p>Add a farm before recording crop sales.</p>
        </div>
      ) : !selectedCrop ? (
        <div className="inventory-empty">
          <Package size={40} />
          <h3>No crops found</h3>
          <p>Add a crop to your selected farm before recording a sale.</p>
        </div>
      ) : (
        <>
          {}
          <div className="sales-selected-crop">
            <div className="sales-crop-icon">
              <Sprout size={24} />
            </div>

            <div>
              <span>Currently selected crop</span>
              <h3>{selectedCropData?.cropName || "Selected Crop"}</h3>
              <p>
                {selectedCropData?.variety || "Variety not specified"}
                {selectedCropData?.season
                  ? ` • ${selectedCropData.season}`
                  : ""}
              </p>
            </div>
          </div>

          {}
          <div className="inventory-stats">
            <div className="inventory-stat-card">
              <div className="inventory-stat-icon">
                <ShoppingBag size={21} />
              </div>
              <div>
                <span>Total Sales</span>
                <h3>{summary.totalSales}</h3>
              </div>
            </div>

            <div className="inventory-stat-card">
              <div className="inventory-stat-icon">
                <Package size={21} />
              </div>
              <div>
                <span>Quantity Sold</span>
                <h3>
                  {summary.totalQuantity.toLocaleString("en-IN")}
                </h3>
              </div>
            </div>

            <div className="inventory-stat-card">
              <div className="inventory-stat-icon">
                <IndianRupee size={21} />
              </div>
              <div>
                <span>Total Revenue</span>
                <h3>{formatCurrency(summary.totalRevenue)}</h3>
              </div>
            </div>
          </div>

          {}
          <div className="inventory-section-header">
            <div>
              <h2>Sales History</h2>
              <p>Sales records for the selected crop</p>
            </div>

            <div className="sales-actions">
              <button
                type="button"
                className="inventory-secondary-btn"
                onClick={handleRefresh}
                disabled={loadingSales}
              >
                <RefreshCw size={16} />
                Refresh
              </button>

              <button
                type="button"
                className="inventory-primary-btn"
                onClick={() => setShowForm(true)}
              >
                <Plus size={17} />
                Record Sale
              </button>
            </div>
          </div>

          {}
          <div className="inventory-table-wrapper">
            {loadingSales ? (
              <div className="inventory-empty">
                <RefreshCw className="animate-spin" size={22} />
                <p>Loading sales history...</p>
              </div>
            ) : sales.length === 0 ? (
              <div className="inventory-empty">
                <ShoppingBag size={38} />
                <h3>No sales recorded</h3>
                <p>Record your first sale for this crop.</p>
              </div>
            ) : (
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Buyer</th>
                    <th>Quantity</th>
                    <th>Price / Unit</th>
                    <th>Total Amount</th>
                    <th>Sale Date</th>
                  </tr>
                </thead>

                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale._id}>
                      <td>
                        <div className="sales-buyer">
                          <User size={16} />
                          <span>{sale.buyerName}</span>
                        </div>
                      </td>

                      <td>
                        {sale.quantity} {sale.unit}
                      </td>

                      <td>{formatCurrency(sale.pricePerUnit)}</td>

                      <td>
                        <strong className="sales-amount">
                          {formatCurrency(sale.totalAmount)}
                        </strong>
                      </td>

                      <td>
                        <span className="sales-date">
                          <CalendarDays size={14} />
                          {formatDate(sale.saleDate)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {}
      {showForm && (
        <div
          className="inventory-modal-overlay"
          onClick={() => !submitting && setShowForm(false)}
        >
          <div
            className="inventory-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <h2>Record Crop Sale</h2>
                <p>Enter the details of your crop sale.</p>
              </div>

              <button
                type="button"
                className="inventory-modal-close"
                onClick={() => setShowForm(false)}
                disabled={submitting}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSale}>
              <div className="inventory-form-grid">
                <div className="inventory-form-group full-width">
                  <label>Buyer Name *</label>
                  <input
                    type="text"
                    name="buyerName"
                    value={form.buyerName}
                    onChange={handleInputChange}
                    placeholder="Enter buyer or trader name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleInputChange}
                    placeholder="Enter quantity"
                    min="0.001"
                    step="any"
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Unit *</label>
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="quintal">Quintal</option>
                    <option value="ton">Ton</option>
                    <option value="bag">Bag</option>
                  </select>
                </div>

                <div className="inventory-form-group">
                  <label>Price Per Unit (₹) *</label>
                  <input
                    type="number"
                    name="pricePerUnit"
                    value={form.pricePerUnit}
                    onChange={handleInputChange}
                    placeholder="Enter price"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Sale Date *</label>
                  <input
                    type="date"
                    name="saleDate"
                    value={form.saleDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="inventory-form-group full-width">
                  <label>Notes</label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleInputChange}
                    placeholder="Add any additional details..."
                    rows={3}
                    maxLength={500}
                  />
                </div>
              </div>

              {}
              <div className="sales-total-preview">
                <div>
                  <span>Estimated Sale Amount</span>
                  <small>
                    {Number(form.quantity) || 0} {form.unit} ×{" "}
                    {formatCurrency(form.pricePerUnit)}
                  </small>
                </div>

                <strong>{formatCurrency(totalAmount)}</strong>
              </div>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-secondary-btn"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-primary-btn"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="animate-spin" size={16} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Record Sale
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


import { useEffect, useState } from "react";
import { Leaf, FlaskConical } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import toast from "react-hot-toast";

import { getAllFarms } from "../services/farm.service";
import { getAllCrops } from "../services/crop.service";
import {
  createFertilizerRecommendation,
  getFertilizerRecommendationHistory,
} from "../services/fertilizer.service";
import { getFertilizerInventory } from "../services/inventory.service";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export default function FertilizerManagement() {
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);

  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("");

  const [region, setRegion] = useState("Delhi");
  const [stage, setStage] = useState("vegetative");
  const [nutrientUnit, setNutrientUnit] = useState("mg/kg");
const [isSaving, setIsSaving] = useState(false);
  const [soilTest, setSoilTest] = useState({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    ph: "",
    testedAt: new Date().toISOString().slice(0, 10),
  });
const [history, setHistory] = useState([]);
const [isHistoryLoading, setIsHistoryLoading] = useState(true);

  const [isLoading, setIsLoading] = useState(true);
  const [isCropsLoading, setIsCropsLoading] = useState(false);
  const [show, setShow] = useState(false);
const [fertilizers, setFertilizers] = useState([]);
const [isInventoryLoading, setIsInventoryLoading] = useState(true);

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
      setShow(false);

      try {
        const data = await getAllCrops(selectedFarm);

        if (isCurrentRequest) {
          setCrops(data);

          if (data.length > 0) {
            setSelectedCrop(data[0]._id);
          }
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

  const currentFarm = farms.find((farm) => farm._id === selectedFarm);
  const currentCrop = crops.find((crop) => crop._id === selectedCrop);
  const area = currentCrop?.cultivatedArea;
  const loadHistory = async () => {
  try {
    const data = await getFertilizerRecommendationHistory();
    setHistory(Array.isArray(data) ? data : []);
  } catch (error) {
    toast.error(
      getErrorMessage(error, "Failed to load fertilizer history")
    );
  } finally {
    setIsHistoryLoading(false);
  }
};useEffect(() => {
  loadHistory();
}, []);

const loadFertilizerInventory = async () => {
  try {
    const data = await getFertilizerInventory();

    setFertilizers(Array.isArray(data) ? data : []);
  } catch (error) {
    toast.error(
      getErrorMessage(error, "Failed to load fertilizer inventory")
    );
  } finally {
    setIsInventoryLoading(false);
  }
};useEffect(() => {
  loadFertilizerInventory();
}, []);

  const handleSoilChange = (event) => {
    const { name, value } = event.target;

    setSoilTest((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

const handleGenerate = async () => {
  if (!selectedFarm || !selectedCrop) {
    toast.error("Please select a farm and crop");
    return;
  }

  const values = [
    soilTest.nitrogen,
    soilTest.phosphorus,
    soilTest.potassium,
    soilTest.ph,
  ];

  if (
    values.some(
      (value) =>
        value === "" || !Number.isFinite(Number(value))
    )
  ) {
    toast.error("Please enter all soil test values");
    return;
  }

  if (
    values.slice(0, 3).some((value) => Number(value) < 0)
  ) {
    toast.error("NPK values cannot be negative");
    return;
  }

  if (Number(soilTest.ph) < 0 || Number(soilTest.ph) > 14) {
    toast.error("Soil pH must be between 0 and 14");
    return;
  }

  if (
    !soilTest.testedAt ||
    soilTest.testedAt > new Date().toISOString().slice(0, 10)
  ) {
    toast.error("Enter a valid soil test date");
    return;
  }

  const payload = {
    farmId: selectedFarm,
    cropId: selectedCrop,
    region,
    growthStage: stage,

    soilTest: {
      nitrogen: Number(soilTest.nitrogen),
      phosphorus: Number(soilTest.phosphorus),
      potassium: Number(soilTest.potassium),
      ph: Number(soilTest.ph),
      testedAt: soilTest.testedAt,
      nutrientUnit,
    },
  };

  try {
    setIsSaving(true);

const result = await createFertilizerRecommendation(payload);

setShow(true);

await loadHistory();

toast.success("Soil test record saved successfully!");

console.log("Saved fertilizer planning record:", result);
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
      "Failed to save soil test record"
    );
  } finally {
    setIsSaving(false);
  }
};

  return (
    <>
      <PageHeader
        title="Fertilizer planner"
        description="Plan nutrient management using your farm details and soil test results."
      />

      <div className="two-col-page">
        <section className="panel form-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">FIELD DETAILS</span>
              <h3>Build a fertilizer plan</h3>
            </div>
            <Leaf className="muted-icon" />
          </div>

          <label className="field">
            <span>State / Region</span>
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="Delhi">Delhi</option>
              <option value="Haryana">Haryana</option>
              <option value="Punjab">Punjab</option>
            </select>
          </label>

          <label className="field">
            <span>Select farm</span>
            <select
              value={selectedFarm}
              onChange={(e) => setSelectedFarm(e.target.value)}
              disabled={isLoading || farms.length === 0}
            >
              <option value="">
                {isLoading ? "Loading farms..." : "Select farm"}
              </option>
              {farms.map((farm) => (
                <option key={farm._id} value={farm._id}>
                  {farm.farmName}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Select crop</span>
            <select
              value={selectedCrop}
              onChange={(e) => {
                setSelectedCrop(e.target.value);
                setShow(false);
              }}
              disabled={!selectedFarm || isCropsLoading || crops.length === 0}
            >
              <option value="">
                {isCropsLoading ? "Loading crops..." : "Select crop"}
              </option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.cropName}
                  {crop.variety ? ` - ${crop.variety}` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Land area</span>
            <input
              type="text"
              value={area ? `${area.value} ${area.unit}` : "Select a crop first"}
              readOnly
            />
          </label>

          <label className="field">
            <span>Growth stage</span>
            <select value={stage} onChange={(e) => setStage(e.target.value)}>
              <option value="pre_sowing">Pre sowing</option>
              <option value="sowing">Sowing</option>
              <option value="vegetative">Vegetative</option>
              <option value="flowering">Flowering</option>
              <option value="fruiting">Fruiting</option>
              <option value="maturity">Maturity</option>
            </select>
          </label>

          <div className="panel-heading">
            <div>
              <span className="eyebrow">SOIL TEST</span>
              <h3>Enter laboratory results</h3>
            </div>
            <FlaskConical className="muted-icon" />
          </div>

          <label className="field">
            <span>Nutrient measurement unit</span>
            <select
              value={nutrientUnit}
              onChange={(e) => setNutrientUnit(e.target.value)}
            >
              <option value="mg/kg">mg/kg</option>
              <option value="ppm">ppm</option>
              <option value="kg/ha">kg/ha</option>
            </select>
          </label>

          {[
            ["nitrogen", "Nitrogen (N)"],
            ["phosphorus", "Phosphorus (P)"],
            ["potassium", "Potassium (K)"],
            ["ph", "Soil pH"],
          ].map(([name, label]) => (
            <label className="field" key={name}>
              <span>{label}</span>
              <input
                type="number"
                name={name}
                min="0"
                max={name === "ph" ? "14" : undefined}
                step="any"
                value={soilTest[name]}
                onChange={handleSoilChange}
                placeholder={`Enter ${label}`}
              />
            </label>
          ))}

          <label className="field">
            <span>Soil test date</span>
            <input
              type="date"
              name="testedAt"
              max={new Date().toISOString().slice(0, 10)}
              value={soilTest.testedAt}
              onChange={handleSoilChange}
            />
          </label>

<button
  className="btn btn-primary full-btn"
  onClick={handleGenerate}
  disabled={!selectedCrop || isCropsLoading || isSaving}
>
  {isSaving ? "Saving soil test..." : "Save soil test record"}
</button>

          {!isLoading && farms.length === 0 && (
            <p className="guidance-note">
              Please create a farm before preparing a fertilizer plan.
            </p>
          )}

          {!isCropsLoading && selectedFarm && crops.length === 0 && (
            <p className="guidance-note">
              No active crops found in this farm. Add a crop first.
            </p>
          )}
        </section>

        <section className="panel result-panel">
          <span className="eyebrow">NUTRIENT PLAN</span>

          {show && currentCrop ? (
            <>
              <div className="result-crop">
                <Leaf />
              </div>

              <h2>{currentCrop.cropName} · {stage.replace("_", " ")}</h2>
              <p>Region: {region}</p>
              <p>Farm: {currentFarm?.farmName}</p>
              <p>Field area: {area?.value} {area?.unit}</p>

              <div className="guidance-note">
                <b>Soil test record saved successfully</b>
                <small>
                  N: {soilTest.nitrogen} · P: {soilTest.phosphorus} ·
                  K: {soilTest.potassium} ({nutrientUnit})
                </small>
                <small>pH: {soilTest.ph}</small>
                <small>Tested on: {soilTest.testedAt}</small>
<small>
  Your soil test information has been saved.
  Fertilizer quantity calculations are pending verified
  regional crop-specific recommendations.
</small>
              </div>
            </>
          ) : (
            <div className="empty-result">
              <div className="empty-illustration">
                <FlaskConical />
              </div>
              <h3>Your nutrient plan starts here</h3>
              <p>
                Select your farm, crop and enter your soil test results.
              </p>
            </div>
          )}
        </section>
      </div>

<section className="panel" style={{ marginTop: "24px" }}>
  <div className="panel-heading">
    <div>
      <span className="eyebrow">SAVED RECORDS</span>
      <h3>Fertilizer planning history</h3>
    </div>

    <FlaskConical className="muted-icon" />
  </div>

  {isHistoryLoading ? (
    <p>Loading fertilizer history...</p>
  ) : history.length === 0 ? (
    <div className="empty-result">
      <h3>No planning records yet</h3>
      <p>Your saved soil-test records will appear here.</p>
    </div>
  ) : (
    <div style={{ display: "grid", gap: "14px" }}>
      {history.map((record) => (
        <div
          key={record._id}
          className="guidance-note"
          style={{ padding: "16px" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <b>
              {record.crop?.cropName || record.cropName}
            </b>

            <span>
              {record.status === "pending_review"
                ? "Pending review"
                : record.status}
            </span>
          </div>

          <p>
            Farm: {record.farm?.farmName || "Farm unavailable"}
          </p>

          <p>
            Region: {record.region} · Growth stage:{" "}
            {record.growthStage?.replaceAll("_", " ")}
          </p>

          <p>
            Field area: {record.farmArea?.value}{" "}
            {record.farmArea?.unit}
          </p>

          <p>
            N: {record.soilTest?.nitrogen} ·
            P: {record.soilTest?.phosphorus} ·
            K: {record.soilTest?.potassium}{" "}
            ({record.soilTest?.nutrientUnit})
          </p>

          <p>Soil pH: {record.soilTest?.ph}</p>

          <small>
            Soil tested:{" "}
            {record.soilTest?.testedAt
              ? new Date(record.soilTest.testedAt).toLocaleDateString("en-IN")
              : "Not available"}
          </small>

          <br />

          <small>
            Record created:{" "}
            {new Date(record.createdAt).toLocaleDateString("en-IN")}
          </small>

          <p>
            <small>
              Fertilizer dosage calculation is pending verified
              regional crop-specific recommendations.
            </small>
          </p>
        </div>
      ))}
    </div>
  )}
</section>

<section className="panel" style={{ marginTop: "24px" }}>
  <div className="panel-heading">
    <div>
      <span className="eyebrow">FARMER INVENTORY</span>
      <h3>Available fertilizers</h3>
    </div>

    <Leaf className="muted-icon" />
  </div>

  {isInventoryLoading ? (
    <p>Loading fertilizer inventory...</p>
  ) : fertilizers.length === 0 ? (
    <div className="empty-result">
      <div className="empty-illustration">
        <FlaskConical />
      </div>
      <h3>No fertilizers in inventory</h3>
      <p>
        Add fertilizer products in your Inventory section
        to see their stock and purchase prices here.
      </p>
    </div>
  ) : (
    <div style={{ display: "grid", gap: "14px" }}>
      {fertilizers.map((item) => {
        const isOutOfStock = item.currentStock <= 0;
        const isLowStock =
          !isOutOfStock &&
          item.currentStock <= item.minimumStock;

        return (
          <div
            key={item._id}
            className="guidance-note"
            style={{ padding: "16px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <b>{item.itemName}</b>

              <span>
                {isOutOfStock
                  ? "Out of stock"
                  : isLowStock
                    ? "Low stock"
                    : "Stock available"}
              </span>
            </div>

            <p>
              Brand: {item.brand || "Not specified"}
            </p>

            <p>
              Available stock: {item.currentStock} {item.unit}
            </p>

            <p>
              Minimum stock: {item.minimumStock} {item.unit}
            </p>

            <p>
              Purchase price: ₹
              {Number(item.unitPurchasePrice || 0).toLocaleString("en-IN")}
              {" "}per {item.unit}
            </p>

            <p>
              Supplier: {item.supplierName || "Not specified"}
            </p>
          </div>
        );
      })}
    </div>
  )}

  <p className="guidance-note" style={{ marginTop: "14px" }}>
    Inventory quantities represent available stock only.
    They are not fertilizer application recommendations.
  </p>
</section>


    </>
  );
}

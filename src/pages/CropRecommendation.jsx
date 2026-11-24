import { useState } from "react";
import { Sprout, Sparkles, Loader2 } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import toast from "react-hot-toast";
import { recommendCrop } from "../services/cropService.js";

export default function CropRecommendation() {
  const [form, setForm] = useState({
    nitrogen: "90",
    phosphorus: "42",
    potassium: "43",
    temperature: "25",
    humidity: "80",
    ph: "6.5",
    rainfall: "200",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();

    const payload = {
      N: Number(form.nitrogen),
      P: Number(form.phosphorus),
      K: Number(form.potassium),
      temperature: Number(form.temperature),
      humidity: Number(form.humidity),
      ph: Number(form.ph),
      rainfall: Number(form.rainfall),
    };

    if (Object.values(payload).some((value) => !Number.isFinite(value))) {
      toast.error("Please enter valid numeric values.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await recommendCrop(payload);

      if (!response?.recommendation?.recommendedCrop) {
        throw new Error("Invalid recommendation response from server.");
      }

      setResult({
        ...response.recommendation,
        historyId: response.historyId,
        createdAt: response.createdAt,
      });

      toast.success("Crop recommendation generated successfully.");
    } catch (error) {
      console.error("Crop recommendation error:", error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to generate crop recommendation."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Crop recommendation"
        description="Find crops suited to your soil nutrients and local growing conditions."
      />

      <div className="two-col-page">
        <form className="panel form-panel" onSubmit={submit}>
          <div className="panel-heading">
            <div>
              <span className="eyebrow">SOIL & CLIMATE INPUTS</span>
              <h3>Enter your field details</h3>
            </div>
            <span className="form-icon">
              <Sprout />
            </span>
          </div>

          <div className="form-grid">
            {[
              ["nitrogen", "Nitrogen (N)", "kg/ha"],
              ["phosphorus", "Phosphorus (P)", "kg/ha"],
              ["potassium", "Potassium (K)", "kg/ha"],
              ["temperature", "Temperature", "�C"],
              ["humidity", "Humidity", "%"],
              ["ph", "Soil pH", "pH"],
              ["rainfall", "Rainfall", "mm"],
            ].map(([name, label, unit]) => (
              <label className="field" key={name}>
                <span>
                  {label} <small>{unit}</small>
                </span>
                <input
                  name={name}
                  type="number"
                  step="any"
                  value={form[name]}
                  onChange={update}
                  required
                />
              </label>
            ))}
          </div>

          <button
            className="btn btn-primary full-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Generating recommendation...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Generate recommendation
              </>
            )}
          </button>
        </form>

        <div className="panel result-panel">
          <span className="eyebrow">YOUR AI INSIGHT</span>

          {loading ? (
            <div className="empty-result">
              <Loader2 size={36} className="animate-spin" />
              <h3>Analyzing your soil...</h3>
              <p>Please wait while the AI model generates crop recommendations.</p>
            </div>
          ) : result ? (
            <>
              <div className="result-crop">
                <Sprout size={38} />
              </div>

              <h2>{result.recommendedCrop}</h2>

              <div className="score-ring">
                {result.confidence}%
                <small>confidence</small>
              </div>

              <p>Recommended crop based on your soil and climate inputs.</p>

              {result.alternatives?.length > 0 && (
                <div className="guidance-note">
                  <b>Alternative crops</b>

                  {result.alternatives.map((item, index) => (
                    <small key={`${item.crop}-${index}`}>
                      {item.crop} � {item.confidence}% confidence
                    </small>
                  ))}
                </div>
              )}

              {result.historyId && (
                <small className="muted">
                  Recommendation saved successfully.
                </small>
              )}
            </>
          ) : (
            <div className="empty-result">
              <div className="empty-illustration">
                <Sprout size={38} />
              </div>
              <h3>Your recommendation awaits</h3>
              <p>
                Fill in the soil and climate details to see suitable crop
                suggestions here.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

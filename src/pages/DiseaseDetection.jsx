
import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  ScanLine,
  Image as ImageIcon,
  X,
  Loader2,
  History,
  BookOpen,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import toast from "react-hot-toast";
import {
  detectDisease,
  getDiseaseHistory,
  getDiseaseById,
  getDiseaseAdvisory,
} from "../services/diseaseService.js";

export default function DiseaseDetection() {
  const input = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedLoading, setSelectedLoading] = useState(false);

  const [advisory, setAdvisory] = useState(null);
  const [advisoryLoading, setAdvisoryLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const loadHistory = async () => {
    setHistoryLoading(true);

    try {
      const records = await getDiseaseHistory();
      setHistory(Array.isArray(records) ? records : []);
    } catch (error) {
      console.error("Disease history error:", error);
      toast.error("Unable to load disease detection history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const choose = (selectedFile) => {
    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image size must not exceed 5 MB.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setAdvisory(null);
  };

  const removeImage = () => {
    setFile(null);
    setPreview("");
    setResult(null);
    setAdvisory(null);

    if (input.current) input.current.value = "";
  };

  const analyzeImage = async () => {
    if (!file) {
      toast.error("Please upload a leaf image first.");
      return;
    }

    setLoading(true);
    setResult(null);
    setAdvisory(null);

    try {
      const response = await detectDisease(file);

      if (!response?.detection?.prediction) {
        throw new Error("Invalid disease detection response.");
      }

      setResult(response.detection);
      toast.success("Disease detection completed successfully.");

      await loadHistory();
    } catch (error) {
      console.error("Disease detection error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to analyze the image."
      );
    } finally {
      setLoading(false);
    }
  };

  const viewDetection = async (detectionId) => {
    setSelectedLoading(true);
    setAdvisory(null);

    try {
      const detection = await getDiseaseById(detectionId);
      setResult(detection);
      setFile(null);
      setPreview("");

      if (input.current) input.current.value = "";
    } catch (error) {
      console.error("Detection detail error:", error);
      toast.error("Unable to load detection details.");
    } finally {
      setSelectedLoading(false);
    }
  };

  const viewAdvisory = async () => {
    if (!result?._id) return;

    setAdvisoryLoading(true);

    try {
      const data = await getDiseaseAdvisory(result._id);
      setAdvisory(data);
    } catch (error) {
      console.error("Disease advisory error:", error);

      toast.error(
        error.response?.data?.message ||
          "Advisory is not available for this detection."
      );
    } finally {
      setAdvisoryLoading(false);
    }
  };

  const formatDate = (value) =>
    value ? new Date(value).toLocaleString("en-IN") : "N/A";

  return (
    <>
      <PageHeader
        title="Plant disease detection"
        description="Upload a clear leaf image to run an AI-assisted disease screening."
      />

      <div className="disease-layout">
        <section className="panel upload-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">IMAGE ANALYSIS</span>
              <h3>Upload a crop image</h3>
            </div>
            <ScanLine className="muted-icon" />
          </div>

          <input
            ref={input}
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => choose(e.target.files?.[0])}
          />

          {preview ? (
            <div className="preview-wrap">
              <img src={preview} alt="Selected plant leaf" />
              <button
                type="button"
                className="remove-preview"
                onClick={removeImage}
                disabled={loading}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="dropzone"
              onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                choose(e.dataTransfer.files?.[0]);
              }}
            >
              <UploadCloud size={34} />
              <b>Click to upload or drag and drop</b>
              <span>PNG, JPG or WEBP · Max 5 MB</span>
            </button>
          )}

          <div className="upload-tips">
            <b>For best results</b>
            <ul>
              <li>Use a well-lit photo with the leaf in focus.</li>
              <li>Capture one leaf against a simple background.</li>
              <li>Avoid shadows and blurry images.</li>
            </ul>
          </div>

          <button
            type="button"
            className="btn btn-primary full-btn"
            disabled={!file || loading}
            onClick={analyzeImage}
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Analyzing image...
              </>
            ) : (
              <>
                <ScanLine size={17} />
                Analyze leaf image
              </>
            )}
          </button>
        </section>

        <section className="panel result-panel">
          <span className="eyebrow">DETECTION RESULT</span>

          {loading || selectedLoading ? (
            <div className="empty-result">
              <Loader2 size={36} className="animate-spin" />
              <h3>Loading detection...</h3>
            </div>
          ) : result ? (
            <>
              <div className="result-crop">
                <ScanLine size={36} />
              </div>

              <h2>{result.prediction?.disease}</h2>
              <p>
                Crop: <b>{result.prediction?.crop}</b>
              </p>

              <div className="score-ring">
                {result.prediction?.confidence}%
                <small>confidence</small>
              </div>

              <div className="guidance-note">
                <b>Detection status</b>
                <small>
                  {result.prediction?.status === "healthy"
                    ? "No disease detected"
                    : "Disease detected"}
                </small>
                <b>AI model</b>
                <small>{result.model}</small>
              </div>

              {result.alternatives?.length > 0 && (
                <div className="guidance-note">
                  <b>Alternative predictions</b>
                  {result.alternatives.map((item, index) => (
                    <small key={index}>
                      {item.crop} — {item.disease} ({item.confidence}%)
                    </small>
                  ))}
                </div>
              )}

              <div className="guidance-note">
                <b>Important disclaimer</b>
                <small>{result.disclaimer}</small>
              </div>

              <button
                type="button"
                className="btn btn-primary full-btn"
                onClick={viewAdvisory}
                disabled={advisoryLoading}
              >
                {advisoryLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Loading advisory...
                  </>
                ) : (
                  <>
                    <BookOpen size={17} />
                    View disease advisory
                  </>
                )}
              </button>

              <small className="muted">
                Detection ID: {result._id}
              </small>
            </>
          ) : (
            <div className="empty-result">
              <div className="empty-illustration">
                <ImageIcon />
              </div>
              <h3>No scan yet</h3>
              <p>
                Your disease screening result and suggested next steps
                will appear here.
              </p>
            </div>
          )}
        </section>
      </div>

      {advisory && (
        <section className="panel" style={{ marginTop: 24 }}>
          <div className="panel-heading">
            <div>
              <span className="eyebrow">AGRICULTURAL GUIDANCE</span>
              <h3>Disease advisory</h3>
            </div>
            <BookOpen className="muted-icon" />
          </div>

          <p>
            <b>{advisory.crop}</b> — {advisory.predictedDisease}
          </p>

          {[
            ["Pathogen", advisory.advisory?.pathogen],
            ["Symptoms", advisory.advisory?.symptoms],
            [
              "Favourable conditions",
              advisory.advisory?.favourableConditions,
            ],
            ["Management", advisory.advisory?.management],
            ["Prevention", advisory.advisory?.prevention],
            ["Caution", advisory.advisory?.caution],
          ].map(([label, value]) => (
            <div className="guidance-note" key={label}>
              <b>{label}</b>
              {Array.isArray(value) ? (
                <ul>
                  {value.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>{value || "Not available"}</p>
              )}
            </div>
          ))}

          <small className="muted">
            Advisory source: {advisory.advisorySource}
          </small>
        </section>
      )}

      <section className="panel" style={{ marginTop: 24 }}>
        <div className="panel-heading">
          <div>
            <span className="eyebrow">PREVIOUS SCANS</span>
            <h3>Disease detection history</h3>
          </div>
          <History className="muted-icon" />
        </div>

        <button
          type="button"
          className="btn"
          onClick={loadHistory}
          disabled={historyLoading}
        >
          {historyLoading ? "Refreshing..." : "Refresh history"}
        </button>

        {historyLoading && history.length === 0 ? (
          <p>Loading history...</p>
        ) : history.length === 0 ? (
          <p>No previous disease detections found.</p>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
            {history.map((item) => (
              <div className="guidance-note" key={item._id}>
                <b>
                  {item.prediction?.crop} — {item.prediction?.disease}
                </b>
                <small>
                  Confidence: {item.prediction?.confidence}%
                </small>
                <small>{formatDate(item.createdAt)}</small>

                <button
                  type="button"
                  className="btn"
                  disabled={selectedLoading}
                  onClick={() => viewDetection(item._id)}
                >
                  View details
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

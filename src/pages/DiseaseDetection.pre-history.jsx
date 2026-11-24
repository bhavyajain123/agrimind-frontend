
import { useRef, useState, useEffect } from "react";
import {
  UploadCloud,
  ScanLine,
  Image as ImageIcon,
  X,
  Loader2,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import toast from "react-hot-toast";
import { detectDisease } from "../services/diseaseService.js";

export default function DiseaseDetection() {
  const input = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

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
  };

  const analyzeImage = async () => {
    if (!file) {
      toast.error("Please upload a leaf image first.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await detectDisease(file);

      if (!response?.detection?.prediction) {
        throw new Error("Invalid disease detection response.");
      }

      setResult(response.detection);

      toast.success("Disease detection completed successfully.");
    } catch (error) {
      console.error("Disease detection error:", error);

      toast.error(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Unable to analyze the image."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setFile(null);
    setPreview("");
    setResult(null);

    if (input.current) input.current.value = "";
  };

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

          {loading ? (
            <div className="empty-result">
              <Loader2 size={36} className="animate-spin" />
              <h3>Analyzing your leaf...</h3>
              <p>Our AI model is examining the uploaded image.</p>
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
                    <small key={`${item.crop}-${item.disease}-${index}`}>
                      {item.crop} — {item.disease} (
                      {item.confidence}%)
                    </small>
                  ))}
                </div>
              )}

              <div className="guidance-note">
                <b>Important disclaimer</b>
                <small>{result.disclaimer}</small>
              </div>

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
    </>
  );
}

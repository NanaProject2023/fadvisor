import { useState } from "react";

export default function UploadImage() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  }

  async function handleUpload() {
    if (!image) return;

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error("Upload failed:", error);
      setResult({ error: "Upload failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="upload-box">
      <input type="file" accept="image/*" onChange={handleChange} />

      {preview && (
        <div className="preview-box">
          <img src={preview} alt="Preview" className="preview-image" />
        </div>
      )}

      <button onClick={handleUpload} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Your Meal"}
      </button>

      {result && (
        <div className="result-box">
          <h3>Your Meal/Food Advisor Analysis Result :</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
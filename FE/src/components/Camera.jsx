
import { useState, useRef, useEffect } from "react";

export default function Camera({ photo, setPhoto }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );
    };
  }, []);

  useEffect(() => {
    if (cameraOpen && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  async function openCamera() {
    setError("");

    try {
      streamRef.current =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

      setCameraOpen(true);
    } catch {
      setError("Unable to access camera. Check permissions.");
    }
  }

  function closeCamera() {
    streamRef.current?.getTracks().forEach(
      (track) => track.stop()
    );

    streamRef.current = null;
    setCameraOpen(false);
  }

  function capturePhoto() {
    const video = videoRef.current;

    if (!video?.videoWidth) return;

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) return;

        if (blob.size > 5 * 1024 * 1024) {
          setError("Photo must be smaller than 5 MB.");
          return;
        }

        const file = new File(
          [blob],
          `camera-${Date.now()}.jpg`,
          { type: "image/jpeg" }
        );

        setPhoto(file);
        setError("");
        closeCamera();
      },
      "image/jpeg",
      0.85
    );
  }

  function uploadPhoto(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowed.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP photo.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Photo must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    setPhoto(file);
    closeCamera();
  }

  function removePhoto() {
    setPhoto(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  return (
    <div className="photo-upload-section">
      <label>Item photo (optional)</label>

      <div className="photo-buttons">
        <button
          type="button"
          className="photo-btn"
          onClick={openCamera}
          disabled={cameraOpen}
        >
          📷 Take Photo
        </button>

        <label
          htmlFor="itemPhoto"
          className="photo-btn"
        >
          🖼️ Upload Photo
        </label>
      </div>

      <input
        ref={fileRef}
        type="file"
        id="itemPhoto"
        accept="image/jpeg,image/png,image/webp"
        onChange={uploadPhoto}
        hidden
      />

      {error && (
        <p className="form-message error">
          {error}
        </p>
      )}

      {cameraOpen && (
        <div id="cameraBox">
          <video
            ref={videoRef}
            id="cameraVideo"
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              maxWidth: "420px",
              borderRadius: "14px",
              marginTop: "14px",
            }}
          />

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "10px",
            }}
          >
            <button
              type="button"
              className="photo-btn"
              onClick={capturePhoto}
            >
              📸 Capture Photo
            </button>

            <button
              type="button"
              className="photo-btn"
              onClick={closeCamera}
            >
              ✕ Cancel
            </button>
          </div>
        </div>
      )}

      {preview && (
        <div id="photoPreviewBox">
          <img
            id="photoPreview"
            src={preview}
            alt="Selected item photo"
            style={{
              maxWidth: "220px",
              borderRadius: "12px",
            }}
          />

          <button
            type="button"
            id="removePhotoBtn"
            onClick={removePhoto}
          >
            Remove photo
          </button>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  VideoOff,
  RotateCcw,
  Upload,
  Sparkles,
  FilePlus2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { PriorityBadge } from "../components/StatusBadge";
import api, { getImageUrl } from "../api/axios";

const AICameraInspectionPage = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [inspectionResult, setInspectionResult] = useState(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        "Your browser does not support live camera access. You can still upload an image from your device."
      );
      return;
    }

    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      setCameraError(
        "Camera permission was denied or no camera device was found. Please allow camera access or upload an image from your device."
      );
      setCameraActive(false);
    }
  };

  // Request camera permission automatically when opening the AI Inspection page
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Attach stream whenever video element becomes visible
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive, previewUrl]);

  const handleCaptureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `capture-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        setImageFile(capturedFile);
        setPreviewUrl(URL.createObjectURL(blob));
        setInspectionResult(null);
        setAnalysisError("");
        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  const handleRetake = () => {
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl("");
    setInspectionResult(null);
    setAnalysisError("");
    startCamera();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setInspectionResult(null);
    setAnalysisError("");
    stopCamera();
  };

  const handleAnalyzeImage = async () => {
    if (!imageFile) {
      setAnalysisError("Please capture or upload an image first.");
      return;
    }

    setAnalyzing(true);
    setAnalysisError("");
    setInspectionResult(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await api.post("/ai/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setInspectionResult(res.data.inspection);
    } catch (err) {
      setAnalysisError(
        err.response?.data?.message ||
          "Failed to analyze image. Please verify the backend and AI Vision API key."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateComplaint = () => {
    if (!inspectionResult) return;
    navigate("/student/submit-complaint", {
      state: { aiInspection: inspectionResult },
    });
  };

  return (
    <DashboardLayout
      title="AI Camera Inspection"
      subtitle="Capture or upload a hostel problem photo for real AI Vision diagnosis"
    >
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Camera / Image Capture Panel */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Camera & Image Input</span>
            </h2>
            <div className="flex items-center gap-2">
              {!previewUrl && (
                <button
                  type="button"
                  onClick={cameraActive ? stopCamera : startCamera}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {cameraActive ? (
                    <>
                      <VideoOff className="w-3.5 h-3.5" />
                      <span>Stop Camera</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>Open Camera</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {cameraError && !previewUrl && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Live Video OR Captured/Uploaded Image Preview */}
          <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Captured hostel issue"
                className="w-full h-full object-contain bg-slate-950"
              />
            ) : cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center px-6 text-slate-400 space-y-2">
                <Camera className="w-10 h-10 mx-auto text-slate-500" />
                <p className="text-sm">
                  Camera preview is off. Click <strong>Open Camera</strong> or{" "}
                  <strong>Upload Image</strong> below.
                </p>
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            {!previewUrl ? (
              <>
                <button
                  type="button"
                  onClick={handleCaptureImage}
                  disabled={!cameraActive}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-semibold transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-blue-600 text-blue-700 hover:bg-blue-50 text-sm font-semibold transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Image</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose Another File</span>
                </button>

                <button
                  type="button"
                  onClick={handleAnalyzeImage}
                  disabled={analyzing}
                  className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing with AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Analyze Image</span>
                    </>
                  )}
                </button>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl p-3.5 text-xs text-blue-900 dark:text-blue-200">
            <strong>Important Note:</strong> AI camera inspection analyzes
            visible signs of damage (water stains, cracks, broken switches,
            damaged furniture, dirty washrooms) and cannot confirm hidden pipe
            leakage inside walls or internal electrical faults.
          </div>
        </div>

        {/* Right: AI Analysis Result Panel */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col">
          <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>AI Vision Diagnosis Result</span>
          </h2>

          {analysisError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
              <div>
                <p className="font-semibold">AI Analysis Could Not Run</p>
                <p className="mt-1 text-xs leading-relaxed">{analysisError}</p>
              </div>
            </div>
          )}

          {analyzing && (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-3" />
              <p className="font-semibold text-slate-800">
                Inspecting image with AI Vision API...
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Identifying problem category, severity, and suggested solution
              </p>
            </div>
          )}

          {!analyzing && !inspectionResult && !analysisError && (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <Sparkles className="w-10 h-10 mb-3 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                No analysis results yet
              </p>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                Capture a photo with your camera or upload an image, then click{" "}
                <strong>Analyze Image</strong>.
              </p>
            </div>
          )}

          {inspectionResult && (
            <div className="space-y-4 fade-in">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
                <div className="flex items-center gap-2 text-emerald-800 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>AI Inspection Complete</span>
                </div>
                {inspectionResult.confidenceScore !== null &&
                  inspectionResult.confidenceScore !== undefined && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                      Confidence: {inspectionResult.confidenceScore}%
                    </span>
                  )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Detected Problem</p>
                  <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {inspectionResult.detectedProblem}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Problem Category</p>
                  <p className="font-bold text-blue-700 dark:text-blue-400 mt-0.5">
                    {inspectionResult.category}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Estimated Severity Level
                </span>
                <PriorityBadge priority={inspectionResult.severity} />
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Description of Problem
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {inspectionResult.description}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                  Suggested Solution / Action
                </p>
                <p className="text-sm text-blue-950 dark:text-blue-100 leading-relaxed">
                  {inspectionResult.suggestedSolution}
                </p>
              </div>

              {inspectionResult.imageUrl && (
                <p className="text-xs text-slate-500">
                  Saved inspection image:{" "}
                  <a
                    href={getImageUrl(inspectionResult.imageUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline"
                  >
                    View uploaded image
                  </a>
                </p>
              )}

              <button
                type="button"
                onClick={handleGenerateComplaint}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Generate Complaint</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AICameraInspectionPage;

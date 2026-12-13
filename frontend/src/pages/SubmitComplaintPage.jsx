import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  FilePlus2,
  Upload,
  Sparkles,
  Camera,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
} from "../constants/complaints";
import api, { getImageUrl } from "../api/axios";

const SubmitComplaintPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const aiData = location.state?.aiInspection || null;

  const [formData, setFormData] = useState({
    title: aiData ? aiData.detectedProblem : "",
    category: aiData ? aiData.category : COMPLAINT_CATEGORIES[0],
    description: aiData
      ? `${aiData.description}\n\nAI Suggested Action: ${aiData.suggestedSolution}`
      : "",
    priority: aiData ? aiData.severity : "Medium",
    hostelBlock: user?.hostelBlock || "Block A",
    roomNumber: user?.roomNumber || "",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(
    aiData?.imageUrl || ""
  );
  const [previewUrl, setPreviewUrl] = useState(
    aiData?.imageUrl ? getImageUrl(aiData.imageUrl) : ""
  );
  const [aiInspectionId] = useState(aiData?._id || "");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setExistingImageUrl("");
    setPreviewUrl(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setSelectedFile(null);
    setExistingImageUrl("");
    setPreviewUrl("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("category", formData.category);
      payload.append("description", formData.description);
      payload.append("priority", formData.priority);
      payload.append("hostelBlock", formData.hostelBlock);
      payload.append("roomNumber", formData.roomNumber);

      if (selectedFile) {
        payload.append("image", selectedFile);
      } else if (existingImageUrl) {
        payload.append("existingImageUrl", existingImageUrl);
      }

      if (aiInspectionId) {
        payload.append("aiInspectionId", aiInspectionId);
      }

      await api.post("/complaints", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Complaint submitted successfully! Redirecting...");
      setTimeout(() => {
        navigate("/student/my-complaints");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit complaint. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Submit Hostel Complaint"
      subtitle="Describe your hostel issue or review AI-detected complaint details"
    >
      <div className="max-w-3xl mx-auto">
        {aiData && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-bold">
                Auto-filled from AI Camera Inspection
              </p>
              <p className="text-xs text-blue-700 mt-0.5">
                You can edit any field below before submitting your complaint to
                the hostel warden.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          {!aiData && (
            <div className="mb-6 pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Want AI to automatically detect the problem from a photo?
              </p>
              <Link
                to="/student/ai-inspection"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-semibold shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Use AI Camera Inspection</span>
              </Link>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Complaint Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g. Water Seepage on Bathroom Wall"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Complaint Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {COMPLAINT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Priority / Severity *
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {COMPLAINT_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Hostel Block *
                </label>
                <input
                  type="text"
                  required
                  value={formData.hostelBlock}
                  onChange={(e) =>
                    setFormData({ ...formData, hostelBlock: e.target.value })
                  }
                  placeholder="Block A"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Room Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.roomNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, roomNumber: e.target.value })
                  }
                  placeholder="204"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the problem clearly (location in room, since when, urgency)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Image Upload / Preview */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Problem Image (Optional)
              </label>

              {previewUrl ? (
                <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3">
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-900/70 text-white hover:bg-red-600 transition-colors"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <img
                    src={previewUrl}
                    alt="Complaint preview"
                    className="w-full max-h-64 object-contain rounded-lg"
                  />
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-xl p-6 cursor-pointer bg-slate-50/70 dark:bg-slate-800/60 transition-colors">
                  <Upload className="w-7 h-7 text-blue-600 dark:text-blue-400 mb-2" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Click to upload an image (JPEG, PNG, WEBP)
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Max size: 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>{submitting ? "Submitting..." : "Submit Complaint"}</span>
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubmitComplaintPage;

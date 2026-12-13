import {
  X,
  Bot,
  Clock,
  MapPin,
  User,
  Wrench,
  Star,
  AlertTriangle,
} from "lucide-react";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
import { getImageUrl } from "../api/axios";

const ComplaintModal = ({ complaint, onClose }) => {
  if (!complaint) return null;

  const ai = complaint.aiInspection;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 fade-in">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-start justify-between gap-4 z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {complaint.category}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {complaint.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/70 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {complaint.hostelBlock}, Room {complaint.roomNumber}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Submitted By</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {complaint.student?.name || "Student"}
                </p>
                {complaint.student?.phone && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {complaint.student.phone}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Wrench className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Assigned Staff</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {complaint.assignedTo?.name || "Not Assigned Yet"}
                </p>
                {complaint.assignedTo?.specialization && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {complaint.assignedTo.specialization}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Complaint Description
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
              {complaint.description}
            </p>
          </div>

          {/* Complaint Image */}
          {complaint.imageUrl && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">
                Uploaded / Captured Photo
              </h3>
              <img
                src={getImageUrl(complaint.imageUrl)}
                alt="Complaint evidence"
                className="w-full max-h-80 object-contain rounded-xl border border-slate-200 bg-slate-100"
              />
            </div>
          )}

          {/* AI Inspection Report */}
          {ai && (
            <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-bold text-sm">
                  <Bot className="w-4 h-4" />
                  <span>AI Camera Inspection Report</span>
                </div>
                {ai.confidenceScore !== null &&
                  ai.confidenceScore !== undefined && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                      Confidence: {ai.confidenceScore}%
                    </span>
                  )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-blue-100 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Detected Problem</p>
                  <p className="font-semibold text-slate-800 dark:text-white">
                    {ai.detectedProblem}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-blue-100 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">AI Category</p>
                  <p className="font-semibold text-slate-800 dark:text-white">{ai.category}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-blue-100 dark:border-slate-700">
                  <p className="text-xs text-slate-500 dark:text-slate-400">AI Severity</p>
                  <p className="font-semibold text-slate-800 dark:text-white">{ai.severity}</p>
                </div>
              </div>

              <div className="text-sm text-slate-700 dark:text-slate-200 space-y-1">
                <p>
                  <span className="font-semibold">Visual Analysis:</span>{" "}
                  {ai.description}
                </p>
                <p>
                  <span className="font-semibold">Suggested Action:</span>{" "}
                  {ai.suggestedSolution}
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ai.limitationsNote}</span>
              </div>
            </div>
          )}

          {/* Staff Repair Notes */}
          {complaint.staffNotes && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-emerald-900 mb-1">
                Maintenance Staff Repair Notes
              </h3>
              <p className="text-sm text-emerald-800">{complaint.staffNotes}</p>
            </div>
          )}

          {/* Student Feedback */}
          {complaint.feedback?.rating && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold text-amber-900">
                  Student Feedback
                </h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= complaint.feedback.rating
                          ? "text-amber-500 fill-amber-500"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {complaint.feedback.comment && (
                <p className="text-sm text-amber-900">
                  "{complaint.feedback.comment}"
                </p>
              )}
            </div>
          )}

          {/* Status History Timeline */}
          {complaint.statusHistory?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Complaint Status History</span>
              </h3>
              <div className="space-y-2.5 border-l-2 border-blue-200 dark:border-blue-800 pl-4 ml-1.5">
                {complaint.statusHistory.map((item, idx) => (
                  <div key={idx} className="relative text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 absolute -left-[21px] top-1.5" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        by {item.updatedByName || "System"} (
                        {item.updatedByRole}) •{" "}
                        {new Date(item.updatedAt).toLocaleString()}
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintModal;

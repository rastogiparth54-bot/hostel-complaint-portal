import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Eye,
  MessageSquarePlus,
  Star,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import ComplaintModal from "../components/ComplaintModal";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from "../constants/complaints";
import api from "../api/axios";

const MyComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Feedback modal state
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [closeComplaint, setCloseComplaint] = useState(true);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const fetchComplaints = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/complaints/my", {
        params: {
          status: statusFilter,
          category: categoryFilter,
          search,
        },
      });
      setComplaints(res.data.complaints);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load complaints.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchComplaints();
  };

  const openFeedbackModal = (complaint) => {
    setFeedbackTarget(complaint);
    setRating(complaint.feedback?.rating || 5);
    setComment(complaint.feedback?.comment || "");
    setCloseComplaint(complaint.status === "Resolved");
    setFeedbackMsg("");
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackTarget) return;
    setSubmittingFeedback(true);
    setFeedbackMsg("");

    try {
      const res = await api.post(`/complaints/${feedbackTarget._id}/feedback`, {
        rating,
        comment,
        closeComplaint,
      });
      setComplaints((prev) =>
        prev.map((c) =>
          c._id === feedbackTarget._id ? res.data.complaint : c
        )
      );
      setFeedbackTarget(null);
    } catch (err) {
      setFeedbackMsg(
        err.response?.data?.message || "Failed to submit feedback."
      );
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <DashboardLayout
      title="My Complaints"
      subtitle="Track complaint status, view AI reports, and give feedback after resolution"
    >
      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            Search
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Complaints Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading your complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              No complaints match your filter criteria.
            </p>
            <Link
              to="/student/submit-complaint"
              className="inline-block mt-3 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Submit a new complaint
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 text-xs uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Complaint</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Assigned Staff</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {complaints.map((c) => {
                  const canGiveFeedback =
                    ["Resolved", "Closed"].includes(c.status) &&
                    !c.feedback?.rating;
                  return (
                    <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {c.hostelBlock} • Room {c.roomNumber} •{" "}
                          {new Date(c.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">{c.category}</td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {c.assignedTo?.name || "Unassigned"}
                      </td>
                      <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedComplaint(c)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>

                        {canGiveFeedback && (
                          <button
                            type="button"
                            onClick={() => openFeedbackModal(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold"
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                            <span>Give Feedback</span>
                          </button>
                        )}

                        {c.feedback?.rating && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>{c.feedback.rating}/5</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Details Modal */}
      <ComplaintModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
      />

      {/* Feedback Modal */}
      {feedbackTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800 fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Submit Repair Feedback
              </h3>
              <button
                type="button"
                onClick={() => setFeedbackTarget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Complaint: <strong>{feedbackTarget.title}</strong>
            </p>

            {feedbackMsg && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-50 text-red-700 text-xs">
                {feedbackMsg}
              </div>
            )}

            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Rating (1 to 5 Stars)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          star <= rating
                            ? "text-amber-500 fill-amber-500"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Feedback Comment
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share whether the issue was fixed satisfactorily..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {feedbackTarget.status === "Resolved" && (
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={closeComplaint}
                    onChange={(e) => setCloseComplaint(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Mark complaint status as Closed</span>
                </label>
              )}

              <button
                type="submit"
                disabled={submittingFeedback}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submittingFeedback ? "Submitting..." : "Submit Feedback"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyComplaintsPage;

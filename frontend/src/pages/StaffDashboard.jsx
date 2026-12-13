import { useState, useEffect } from "react";
import {
  Wrench,
  Clock,
  CheckCircle2,
  ClipboardList,
  Eye,
  AlertCircle,
  X,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import ComplaintModal from "../components/ComplaintModal";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const StaffDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Repair update modal state
  const [updateTarget, setUpdateTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState("In Progress");
  const [staffNotes, setStaffNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadAssigned = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, assignedRes] = await Promise.all([
        api.get("/complaints/stats"),
        api.get("/complaints/assigned", {
          params: { status: statusFilter },
        }),
      ]);
      setStats(statsRes.data.stats);
      setComplaints(assignedRes.data.complaints);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load assigned complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssigned();
  }, [statusFilter]);

  const openUpdateModal = (complaint) => {
    setUpdateTarget(complaint);
    setNextStatus(
      complaint.status === "Assigned" ? "In Progress" : complaint.status
    );
    setStaffNotes(complaint.staffNotes || "");
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!updateTarget) return;
    setUpdating(true);
    setError("");

    try {
      const res = await api.put(`/complaints/${updateTarget._id}/status`, {
        status: nextStatus,
        staffNotes,
      });
      setComplaints((prev) =>
        prev.map((c) => (c._id === updateTarget._id ? res.data.complaint : c))
      );
      setUpdateTarget(null);
      setSuccessMsg(res.data.message);
      setTimeout(() => setSuccessMsg(""), 3500);
      // Refresh stats
      const statsRes = await api.get("/complaints/stats");
      setStats(statsRes.data.stats);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update complaint status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const statCards = [
    {
      label: "Total Assigned",
      value: stats?.total ?? 0,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending / In Progress",
      value: stats?.activeCount ?? 0,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Resolved / Closed",
      value: stats?.completedCount ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <DashboardLayout
      title={`Maintenance Staff Dashboard`}
      subtitle={`Welcome, ${user?.name}${
        user?.specialization ? ` (${user.specialization})` : ""
      }`}
    >
      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                  {loading ? "..." : card.value}
                </p>
              </div>
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Assigned Maintenance Tasks
          </h3>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Assigned Tasks</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading assigned tasks...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No maintenance tasks assigned to you right now.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 text-xs uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Problem & Location</th>
                  <th className="px-5 py-3">Student Contact</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Repair Notes</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                      <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                        {c.category}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {c.hostelBlock} • Room {c.roomNumber}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {c.student?.name}
                      </p>
                      <p>{c.student?.phone || "No phone"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {c.staffNotes || "No notes yet"}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaint(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openUpdateModal(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Update Work</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Detail Modal */}
      <ComplaintModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
      />

      {/* Update Status & Notes Modal */}
      {updateTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 dark:border-slate-800 fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Update Repair Status
              </h3>
              <button
                type="button"
                onClick={() => setUpdateTarget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Task: <strong>{updateTarget.title}</strong> (
              {updateTarget.hostelBlock}, Room {updateTarget.roomNumber})
            </p>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Complaint Status
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Repair / Inspection Notes
                </label>
                <textarea
                  rows={4}
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  placeholder="Describe what was inspected or repaired (e.g. Replaced faulty wall tap washer and sealed joint)..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{updating ? "Saving..." : "Save Status & Notes"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StaffDashboard;

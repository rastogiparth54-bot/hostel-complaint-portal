import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Eye,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import ComplaintModal from "../components/ComplaintModal";
import { COMPLAINT_CATEGORIES } from "../constants/complaints";
import api from "../api/axios";

const WardenDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadWardenData = async () => {
      try {
        const [statsRes, complaintsRes] = await Promise.all([
          api.get("/complaints/stats"),
          api.get("/complaints/all"),
        ]);
        setStats(statsRes.data.stats);
        setRecentComplaints(complaintsRes.data.complaints.slice(0, 6));
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load warden dashboard."
        );
      } finally {
        setLoading(false);
      }
    };
    loadWardenData();
  }, []);

  const statCards = [
    {
      label: "Total Complaints",
      value: stats?.total ?? 0,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending / Active",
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
    {
      label: "AI Vision Reports",
      value: stats?.aiAssistedCount ?? 0,
      icon: Sparkles,
      color: "bg-sky-50 text-sky-600",
    },
  ];

  const maxCategoryCount = Math.max(
    1,
    ...COMPLAINT_CATEGORIES.map((c) => stats?.categoryCounts?.[c] || 0)
  );

  return (
    <DashboardLayout
      title="Warden Dashboard"
      subtitle="Hostel-wide complaint statistics, AI inspections, and repair tracking"
    >
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <div className="flex items-center justify-between">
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
            </div>
          );
        })}
      </div>

      {/* Category & Status Breakdown */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Complaints by Category</span>
            </h3>
            <Link
              to="/warden/manage-complaints"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {COMPLAINT_CATEGORIES.map((cat) => {
              const count = stats?.categoryCounts?.[cat] || 0;
              const widthPercent = Math.round((count / maxCategoryCount) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{cat}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{count}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${count === 0 ? 0 : Math.max(6, widthPercent)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Status Summary</h3>
            <div className="space-y-3 text-sm">
              {[
                "Pending",
                "Assigned",
                "In Progress",
                "Resolved",
                "Closed",
              ].map((status) => (
                <div
                  key={status}
                  className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0"
                >
                  <StatusBadge status={status} />
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {stats?.statusCounts?.[status] ?? 0}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/warden/manage-complaints"
            className="mt-6 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold text-center transition-colors"
          >
            Assign & Manage Complaints
          </Link>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white">Latest Student Complaints</h3>
          <Link
            to="/warden/manage-complaints"
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Open Full Table
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading complaints...
          </div>
        ) : recentComplaints.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No student complaints submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 text-xs uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Student & Room</th>
                  <th className="px-5 py-3">Issue</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Assigned To</th>
                  <th className="px-5 py-3 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentComplaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {c.student?.name || "Student"}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {c.hostelBlock} • Room {c.roomNumber}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{c.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.category}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {c.assignedTo?.name || "Unassigned"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaint(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ComplaintModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
      />
    </DashboardLayout>
  );
};

export default WardenDashboard;

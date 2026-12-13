import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Camera,
  FilePlus2,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import ComplaintModal from "../components/ComplaintModal";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, complaintsRes] = await Promise.all([
          api.get("/complaints/stats"),
          api.get("/complaints/my"),
        ]);
        setStats(statsRes.data.stats);
        setRecentComplaints(complaintsRes.data.complaints.slice(0, 5));
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load student dashboard."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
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
      label: "AI Inspected",
      value: stats?.aiAssistedCount ?? 0,
      icon: Sparkles,
      color: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name}`}
      subtitle="Track your hostel complaints or inspect room problems with AI Camera"
    >
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Quick Action Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-600 rounded-2xl p-6 text-white mb-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold">
            Spot a problem in your hostel room?
          </h2>
          <p className="text-blue-100 text-sm mt-1">
            Use the AI Camera Inspection to detect visible damage automatically,
            or submit a complaint directly.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/student/ai-inspection"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 shadow-sm transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>AI Camera Inspection</span>
          </Link>
          <Link
            to="/student/submit-complaint"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800/70 border border-blue-400/40 text-white font-semibold text-sm hover:bg-blue-800 transition-colors"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Submit Complaint</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

      {/* Recent Complaints Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white">Recent Complaints</h3>
          <Link
            to="/student/my-complaints"
            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            View All
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading complaints...
          </div>
        ) : recentComplaints.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              You have not submitted any complaints yet.
            </p>
            <Link
              to="/student/ai-inspection"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              <Camera className="w-4 h-4" />
              <span>Try AI Camera Inspection</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 text-xs uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentComplaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-white">
                      {c.title}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">{c.category}</td>
                    <td className="px-6 py-3.5">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaint(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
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

export default StudentDashboard;

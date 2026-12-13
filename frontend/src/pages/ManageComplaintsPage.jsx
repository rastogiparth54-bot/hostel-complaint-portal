import { useState, useEffect } from "react";
import {
  Search,
  Eye,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Bot,
  Image as ImageIcon,
} from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import ComplaintModal from "../components/ComplaintModal";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
} from "../constants/complaints";
import api from "../api/axios";

const ManageComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackBanner, setFeedbackBanner] = useState({ type: "", text: "" });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [staffSelections, setStaffSelections] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const [complaintsRes, staffRes] = await Promise.all([
        api.get("/complaints/all", {
          params: {
            status: statusFilter,
            category: categoryFilter,
            priority: priorityFilter,
            search,
          },
        }),
        api.get("/auth/staff"),
      ]);
      setComplaints(complaintsRes.data.complaints);
      setStaffList(staffRes.data.staff);

      const initialSelections = {};
      complaintsRes.data.complaints.forEach((c) => {
        if (c.assignedTo?._id) {
          initialSelections[c._id] = c.assignedTo._id;
        }
      });
      setStaffSelections(initialSelections);
    } catch (err) {
      setFeedbackBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to load complaints.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, categoryFilter, priorityFilter]);

  const showMessage = (type, text) => {
    setFeedbackBanner({ type, text });
    setTimeout(() => setFeedbackBanner({ type: "", text: "" }), 3500);
  };

  const handleAssignStaff = async (complaintId) => {
    const staffId = staffSelections[complaintId];
    if (!staffId) {
      showMessage("error", "Please select a maintenance staff member first.");
      return;
    }

    try {
      const res = await api.put(`/complaints/${complaintId}/assign`, {
        staffId,
      });
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? res.data.complaint : c))
      );
      showMessage("success", res.data.message);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Failed to assign staff."
      );
    }
  };

  const handlePriorityChange = async (complaintId, priority) => {
    try {
      const res = await api.put(`/complaints/${complaintId}/priority`, {
        priority,
      });
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? res.data.complaint : c))
      );
      showMessage("success", res.data.message);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Failed to update priority."
      );
    }
  };

  const handleStatusChange = async (complaintId, status) => {
    try {
      const res = await api.put(`/complaints/${complaintId}/status`, {
        status,
      });
      setComplaints((prev) =>
        prev.map((c) => (c._id === complaintId ? res.data.complaint : c))
      );
      showMessage("success", res.data.message);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Failed to update status."
      );
    }
  };

  return (
    <DashboardLayout
      title="Manage Complaints"
      subtitle="Review images and AI inspection reports, set priority, and assign maintenance staff"
    >
      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mb-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchData();
          }}
          className="sm:col-span-2 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, block, room..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Priorities</option>
          {COMPLAINT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {feedbackBanner.text && (
        <div
          className={`mb-4 p-3.5 rounded-xl text-sm flex items-center gap-2 border ${
            feedbackBanner.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedbackBanner.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedbackBanner.text}</span>
        </div>
      )}

      {/* Complaints Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading complaints...
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No complaints found for the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 text-xs uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Complaint & Student</th>
                  <th className="px-4 py-3">Evidence</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assign Maintenance Staff</th>
                  <th className="px-4 py-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-4 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                      <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                        {c.category}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {c.student?.name} • {c.hostelBlock}, Room {c.roomNumber}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        {c.imageUrl ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>Photo attached</span>
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No photo
                          </span>
                        )}
                        {c.aiInspection && (
                          <span className="inline-flex items-center gap-1 text-xs text-blue-700 font-medium">
                            <Bot className="w-3.5 h-3.5" />
                            <span>AI Report</span>
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="space-y-1.5">
                        <PriorityBadge priority={c.priority} />
                        <select
                          value={c.priority}
                          onChange={(e) =>
                            handlePriorityChange(c._id, e.target.value)
                          }
                          className="block w-28 px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          {COMPLAINT_PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="space-y-1.5">
                        <StatusBadge status={c.status} />
                        <select
                          value={c.status}
                          onChange={(e) =>
                            handleStatusChange(c._id, e.target.value)
                          }
                          className="block w-32 px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          {COMPLAINT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={staffSelections[c._id] || ""}
                          onChange={(e) =>
                            setStaffSelections({
                              ...staffSelections,
                              [c._id]: e.target.value,
                            })
                          }
                          className="w-44 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option value="">-- Select Staff --</option>
                          {staffList.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.name}
                              {s.specialization ? ` (${s.specialization})` : ""}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAssignStaff(c._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Assign</span>
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedComplaint(c)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold"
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

export default ManageComplaintsPage;

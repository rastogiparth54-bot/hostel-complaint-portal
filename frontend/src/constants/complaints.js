export const COMPLAINT_CATEGORIES = [
  "Water seepage",
  "Plumbing",
  "Electrical problems",
  "Internet problems",
  "Mess problems",
  "Cleaning",
  "Furniture damage",
  "Other problems",
];

export const COMPLAINT_STATUSES = [
  "Pending",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
];

export const COMPLAINT_PRIORITIES = ["Low", "Medium", "High"];

export const STATUS_COLORS = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Assigned: "bg-blue-100 text-blue-800 border-blue-200",
  "In Progress": "bg-indigo-100 text-indigo-800 border-indigo-200",
  Resolved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Closed: "bg-slate-200 text-slate-700 border-slate-300",
};

export const PRIORITY_COLORS = {
  Low: "bg-sky-50 text-sky-700 border-sky-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-red-100 text-red-700 border-red-200",
};

export const ROLE_LABELS = {
  student: "Student",
  warden: "Warden",
  staff: "Maintenance Staff",
};

export const SAMPLE_ACCOUNTS = [
  {
    role: "student",
    label: "Student Demo",
    email: "student@hostel.com",
    password: "password123",
  },
  {
    role: "warden",
    label: "Warden Demo",
    email: "warden@hostel.com",
    password: "password123",
  },
  {
    role: "staff",
    label: "Staff Demo",
    email: "staff@hostel.com",
    password: "password123",
  },
];

const COMPLAINT_CATEGORIES = [
  "Water seepage",
  "Plumbing",
  "Electrical problems",
  "Internet problems",
  "Mess problems",
  "Cleaning",
  "Furniture damage",
  "Other problems",
];

const COMPLAINT_STATUSES = [
  "Pending",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
];

const COMPLAINT_PRIORITIES = ["Low", "Medium", "High"];

const USER_ROLES = ["student", "warden", "staff"];

module.exports = {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
  USER_ROLES,
};

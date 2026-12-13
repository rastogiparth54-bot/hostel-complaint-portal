import { STATUS_COLORS, PRIORITY_COLORS } from "../constants/complaints";

export const StatusBadge = ({ status }) => {
  const style =
    STATUS_COLORS[status] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {status}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const style =
    PRIORITY_COLORS[priority] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {priority}
    </span>
  );
};

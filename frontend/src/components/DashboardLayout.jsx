import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  FilePlus2,
  Camera,
  ClipboardList,
  ShieldCheck,
  Wrench,
  UserCircle,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS } from "../constants/complaints";
import ThemeToggle from "./ThemeToggle";

const ROLE_MENUS = {
  student: [
    {
      label: "Student Dashboard",
      to: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "AI Camera Inspection",
      to: "/student/ai-inspection",
      icon: Camera,
    },
    {
      label: "Submit Complaint",
      to: "/student/submit-complaint",
      icon: FilePlus2,
    },
    {
      label: "My Complaints",
      to: "/student/my-complaints",
      icon: ClipboardList,
    },
    {
      label: "Profile",
      to: "/profile",
      icon: UserCircle,
    },
  ],
  warden: [
    {
      label: "Warden Dashboard",
      to: "/warden/dashboard",
      icon: ShieldCheck,
    },
    {
      label: "Manage Complaints",
      to: "/warden/manage-complaints",
      icon: ClipboardList,
    },
    {
      label: "Profile",
      to: "/profile",
      icon: UserCircle,
    },
  ],
  staff: [
    {
      label: "Staff Dashboard",
      to: "/staff/dashboard",
      icon: Wrench,
    },
    {
      label: "Profile",
      to: "/profile",
      icon: UserCircle,
    },
  ],
};

const DashboardLayout = ({ title, subtitle, children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = ROLE_MENUS[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-200">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-blue-900 dark:bg-slate-900 dark:border-r dark:border-slate-800 text-white flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="px-5 py-5 border-b border-blue-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-500 flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">HostelCare AI</p>
              <p className="text-[11px] text-blue-200">Complaint Portal</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-blue-200 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User role card */}
        <div className="px-5 py-4 border-b border-blue-800/80 bg-blue-950/30">
          <p className="text-xs uppercase tracking-wider text-blue-300 font-semibold">
            {ROLE_LABELS[user?.role] || "User"}
          </p>
          <p className="font-semibold text-sm text-white truncate mt-0.5">
            {user?.name}
          </p>
          <p className="text-xs text-blue-200 truncate">{user?.email}</p>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-blue-100 hover:bg-blue-800/70 hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-blue-200 hover:bg-blue-800/70 hover:text-white transition-colors"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Home Page</span>
          </Link>
        </nav>

        {/* Logout button */}
        <div className="p-4 border-t border-blue-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-800 hover:bg-red-600 text-sm font-medium text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-20 transition-colors duration-200">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user?.hostelBlock && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {user.hostelBlock}
                {user.roomNumber ? ` • Room ${user.roomNumber}` : ""}
              </span>
            )}
            <Link
              to="/profile"
              className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm hover:bg-blue-700 transition-colors"
              title="View Profile"
            >
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </Link>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

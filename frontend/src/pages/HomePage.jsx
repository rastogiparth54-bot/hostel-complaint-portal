import { Link } from "react-router-dom";
import {
  Building2,
  Camera,
  ShieldCheck,
  Wrench,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ClipboardList,
} from "lucide-react";
import { useAuth, getDashboardPathByRole } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white text-base">
                HostelCare AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                Smart Hostel Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link
                to={getDashboardPathByRole(user.role)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-800/80 border border-blue-500/40 text-xs font-semibold text-blue-100">
              <Sparkles className="w-4 h-4 text-sky-300" />
              <span>AI Vision Powered Hostel Maintenance</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              AI-Based Hostel Complaint Management Portal
            </h1>
            <p className="text-blue-100 text-base sm:text-lg leading-relaxed max-w-xl">
              Report hostel maintenance problems effortlessly. Capture a live
              photo using AI Camera Inspection, automatically detect visible
              damage, and track real-time repair progress from Student to Warden
              to Maintenance Staff.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              {isAuthenticated ? (
                <Link
                  to={getDashboardPathByRole(user.role)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-800 font-bold text-sm hover:bg-blue-50 shadow-lg transition-all"
                >
                  <span>Open My Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-800 font-bold text-sm hover:bg-blue-50 shadow-lg transition-all"
                  >
                    <span>Student Registration</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600/40 border border-blue-300/40 text-white font-semibold text-sm hover:bg-blue-600/60 transition-all"
                  >
                    <span>Portal Login (All Roles)</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Feature Highlight Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-sky-400/20 border border-sky-300/40 flex items-center justify-center">
                <Camera className="w-6 h-6 text-sky-200" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-white">
                  Smart AI Camera Inspection
                </h2>
                <p className="text-xs text-blue-200">
                  Real-time Vision API analysis for hostel problems
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              {[
                "Water seepage & damp patches",
                "Broken switches & fittings",
                "Leaking pipes & plumbing",
                "Damaged furniture & doors",
                "Wall cracks & ceiling damage",
                "Dirty washrooms & cleaning",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 bg-blue-950/40 px-3 py-2 rounded-lg border border-blue-400/20"
                >
                  <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
                  <span className="text-blue-50">{item}</span>
                </div>
              ))}
            </div>

            <p className="text-xs text-blue-200 border-t border-white/15 pt-4">
              Click <strong>"Generate Complaint"</strong> after AI analysis to
              auto-fill category, severity, description, and image evidence.
            </p>
          </div>
        </div>
      </section>

      {/* Three Roles Section */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Built for Every Hostel Stakeholder
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-2 text-sm sm:text-base">
              Three dedicated role-based dashboards connected to a unified
              MongoDB database.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <ClipboardList className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">1. Student</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Register room complaints manually or via AI Camera Inspection,
                upload evidence photos, track live status updates, and rate
                completed repairs.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">2. Warden</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Monitor all hostel complaints and statistics, inspect AI reports
                and photos, adjust complaint priorities, and assign tasks to
                maintenance staff.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                3. Maintenance Staff
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                View assigned complaints with exact room locations and images,
                update work progress, log repair notes, and mark issues as
                Resolved.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            AI-Based Hostel Complaint Management Portal • B.Tech CSE (Data
            Science) FSD Mini Project
          </p>
          <p>Built with React, Tailwind CSS, Node.js, Express, MongoDB & AI Vision</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentDashboard from "./pages/StudentDashboard";
import SubmitComplaintPage from "./pages/SubmitComplaintPage";
import AICameraInspectionPage from "./pages/AICameraInspectionPage";
import MyComplaintsPage from "./pages/MyComplaintsPage";
import WardenDashboard from "./pages/WardenDashboard";
import ManageComplaintsPage from "./pages/ManageComplaintsPage";
import StaffDashboard from "./pages/StaffDashboard";
import ProfilePage from "./pages/ProfilePage";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student Pages */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/submit-complaint"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <SubmitComplaintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/ai-inspection"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AICameraInspectionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-complaints"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <MyComplaintsPage />
              </ProtectedRoute>
            }
          />

          {/* Warden Pages */}
          <Route
            path="/warden/dashboard"
            element={
              <ProtectedRoute allowedRoles={["warden"]}>
                <WardenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/warden/manage-complaints"
            element={
              <ProtectedRoute allowedRoles={["warden"]}>
                <ManageComplaintsPage />
              </ProtectedRoute>
            }
          />

          {/* Maintenance Staff Pages */}
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRoles={["staff"]}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          {/* Shared Profile Page */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["student", "warden", "staff"]}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

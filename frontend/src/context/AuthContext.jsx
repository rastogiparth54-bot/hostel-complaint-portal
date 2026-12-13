import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("hostel_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem("hostel_token")
  );
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/auth/profile");
        setUser(res.data.user);
        localStorage.setItem("hostel_user", JSON.stringify(res.data.user));
      } catch (err) {
        logout();
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, []);

  const saveSession = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem("hostel_token", nextToken);
    localStorage.setItem("hostel_user", JSON.stringify(nextUser));
  };

  const login = async (credentials) => {
    const res = await api.post("/auth/login", credentials);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (formData) => {
    const res = await api.post("/auth/register", formData);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("hostel_user", JSON.stringify(updatedUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("hostel_token");
    localStorage.removeItem("hostel_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
};

export const getDashboardPathByRole = (role) => {
  if (role === "warden") return "/warden/dashboard";
  if (role === "staff") return "/staff/dashboard";
  return "/student/dashboard";
};

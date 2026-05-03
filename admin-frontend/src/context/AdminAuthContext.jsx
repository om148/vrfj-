/* eslint-disable react-hooks/set-state-in-effect, react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const token = localStorage.getItem("adminToken");
    const name = localStorage.getItem("adminName");
    if (token && name) {
      return {
        id: localStorage.getItem("adminId"),
        email: localStorage.getItem("adminEmail"),
        name: name
      };
    }
    return null;
  });
  const [isAdmin, setIsAdmin] = useState(!!localStorage.getItem("adminToken"));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setAdmin(null);
      setIsAdmin(false);
      setLoading(false);
      return;
    }
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
    axios
      .post(`${API_URL}/api/admin/verify`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        if (response.data && response.data.admin) {
          setAdmin(response.data.admin);
          setIsAdmin(true);
          setError(null);
        } else {
          setAdmin(null);
          setIsAdmin(false);
          setError("Not an admin user");
        }
      })
      .catch((err) => {
        setAdmin(null);
        setIsAdmin(false);
        setError(err.response?.data?.error || err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = (token, adminData) => {
    localStorage.setItem("adminToken", token);
    localStorage.setItem("adminId", adminData.id);
    localStorage.setItem("adminEmail", adminData.email);
    localStorage.setItem("adminName", adminData.name);
    setAdmin(adminData);
    setIsAdmin(true);
  };

  const logout = () => {
    localStorage.clear();
    setAdmin(null);
    setIsAdmin(false);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, isAdmin, loading, error, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
};

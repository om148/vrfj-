import React, { useState, useEffect } from "react";

import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAdminAuth } from "../context/AdminAuthContext";
import { FiMail, FiLock, FiShield } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/login.css";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // No captcha needed for admin login as per request
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      const response = await axios.post(`${API_URL}/api/admin/login`, {
        email,
        password,
      });
      const { token, admin } = response.data;
      
      // Use the login function from context to update state and storage
      login(token, admin);
      
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Admin login failed", error);
      if (error.response && error.response.data && error.response.data.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error(error.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <FiShield className="shield-icon" />
        <h2>Admin Portal</h2>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label htmlFor="admin-email" className="sr-only">Admin Email</label>
            <FiMail className="input-icon" />
            <input
              id="admin-email"
              name="email"
              type="email"
              placeholder="Admin Email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label htmlFor="admin-password" className="sr-only">Password</label>
            <FiLock className="input-icon" />
            <input
              id="admin-password"
              name="password"
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>


          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
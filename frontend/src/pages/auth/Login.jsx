import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { FiMail, FiLock, FiRefreshCw, FiLogIn, FiCheckCircle } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "../../styles/pages/login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { updateUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  
  // Captcha
  const createCaptcha = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
  };
  const [captcha, setCaptcha] = useState(() => createCaptcha());
  const [userCaptcha, setUserCaptcha] = useState("");

  const generateCaptcha = () => setCaptcha(createCaptcha());
  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    if (location.state?.alert) {
      setAlertMessage(location.state.alert);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault(); 
    if (userCaptcha.trim() !== captcha.trim()) {
      toast.error("Captcha Incorrect");
      generateCaptcha();
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login Failed");

      localStorage.setItem("userToken", data.token);
      updateUser(data.user);
      toast.success("Login Successful ");
      navigate("/");
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login</h2>
        {alertMessage && (
          <div className="login-alert" role="status" aria-live="polite">
            {alertMessage}
          </div>
        )}
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <FiMail className="input-icon" aria-hidden="true" />
            <label htmlFor="login-email" className="sr-only">Email address</label>
            <input id="login-email" name="email" type="email" placeholder="Email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="input-group">
            <FiLock className="input-icon" aria-hidden="true" />
            <label htmlFor="login-password" className="sr-only">Password</label>
            <input id="login-password" name="password" type="password" placeholder="Password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div className="captcha-container">
            <div className="captcha-text" aria-live="polite">Captcha: {captcha}</div>
            <button type="button" className="refresh-btn" onClick={generateCaptcha} title="Refresh Captcha" aria-label="Refresh Captcha"><FiRefreshCw /></button>
          </div>
          <label htmlFor="captcha-input" className="sr-only">Enter Captcha</label>
          <input id="captcha-input" name="captcha" type="text" placeholder="Enter Captcha" required className="captcha-input" autoComplete="off" value={userCaptcha} onChange={(e) => setUserCaptcha(e.target.value)} />

          <div style={{ textAlign: "right", marginBottom: "15px" }}>
            <Link to="/forgot-password" style={{ color: "#a98b50", fontSize: "13px", textDecoration: "none" }}>
              Forgot Password?
            </Link>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"} <FiLogIn />
          </button>
        </form>
        <p>Don’t have an account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  );
};

export default Login;

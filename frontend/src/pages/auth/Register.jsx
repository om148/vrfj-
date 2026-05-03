import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { FiUser, FiMail, FiPhone, FiLock, FiCheckCircle, FiArrowRight } from "react-icons/fi";
import "../../styles/pages/register.css";

function Register() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");

  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ===== SEND OTP =====
  const sendOtp = async () => {
    setSendingOtp(true);
    try {
      const res = await fetch(`${API}/api/users/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email.trim().toLowerCase() }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      toast.success("OTP sent from VR Fashion Jewellery! Check your email.");
      setStep(2);
      setResendTimer(30); // countdown for 30 seconds
    } catch (err) {
      console.error("OTP send error:", err);
      toast.error("Error: " + err.message);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSendOtp = (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.warning("Passwords do not match!");
      return;
    }

    if (form.password.length < 6) {
      toast.warning("Password must be at least 6 characters!");
      return;
    }

    sendOtp();
  };

  // ===== VERIFY OTP =====
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setVerifyingOtp(true);

    try {
      const verifyRes = await fetch(`${API}/api/users/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email.trim().toLowerCase(), code: otp.trim() }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || "OTP verification failed");

      const registerRes = await fetch(`${API}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password
        }),
      });

      const registerData = await registerRes.json();
      if (!registerRes.ok) throw new Error(registerData.error || "Registration failed");

      // Log them in immediately after registration
      const loginRes = await fetch(`${API}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password
        }),
      });

      const loginData = await loginRes.json();
      if (loginRes.ok) {
        localStorage.setItem("userToken", loginData.token);
        updateUser(loginData.user);
      }

      toast.success("Registration successful! Welcome to VR FJ.");
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setVerifyingOtp(false);
    }
  };

  // ===== RESEND TIMER =====
  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendTimer]);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2>Register</h2>

        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <div className="input-group">
              <FiUser className="input-icon" aria-hidden="true" />
              <label htmlFor="reg-name" className="sr-only">Full Name</label>
              <input id="reg-name" type="text" name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required autoComplete="name" />
            </div>
            <div className="input-group">
              <FiMail className="input-icon" aria-hidden="true" />
              <label htmlFor="reg-email" className="sr-only">Email address</label>
              <input id="reg-email" type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required autoComplete="email" />
            </div>
            <div className="input-group">
              <FiPhone className="input-icon" aria-hidden="true" />
              <label htmlFor="reg-phone" className="sr-only">Phone Number</label>
              <input id="reg-phone" type="tel" name="phone" placeholder="Phone Number" value={form.phone} onChange={handleChange} required autoComplete="tel" />
            </div>
            <div className="input-group">
              <FiLock className="input-icon" aria-hidden="true" />
              <label htmlFor="reg-password" className="sr-only">Create Password</label>
              <input id="reg-password" type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required autoComplete="new-password" />
            </div>
            <div className="input-group">
              <FiLock className="input-icon" aria-hidden="true" />
              <label htmlFor="reg-confirm" className="sr-only">Confirm Password</label>
              <input id="reg-confirm" type="password" name="confirmPassword" placeholder="Confirm Password" value={form.confirmPassword} onChange={handleChange} required autoComplete="new-password" />
            </div>
            <button type="submit" className="register-btn" disabled={sendingOtp}>
              {sendingOtp ? "Sending OTP..." : "Get Started"} <FiArrowRight />
            </button>
            <p className="auth-footer">Already have an account? <Link to="/login">Login</Link></p>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <p className="otp-desc">
              An OTP has been sent to <strong>{form.email}</strong>. Enter it below to complete registration.
            </p>
            <div className="input-group">
              <FiCheckCircle className="input-icon" aria-hidden="true" />
              <label htmlFor="reg-otp" className="sr-only">Enter OTP Code</label>
              <input id="reg-otp" type="text" name="otp" placeholder="Enter OTP" className="otp-input" value={otp} onChange={(e) => setOtp(e.target.value)} required autoComplete="one-time-code" />
            </div>

            <button type="submit" className="register-btn" disabled={verifyingOtp}>
              {verifyingOtp ? "Verifying..." : "Verify & Register"}
            </button>

            {/* Resend OTP */}
            <div className="resend-container">
              <button type="button" className="btn-link" onClick={sendOtp} disabled={resendTimer > 0 || sendingOtp}>
                {resendTimer > 0 ? `Resend OTP in ${formatTimer(resendTimer)}` : "Resend OTP"}
              </button>
              
              <button type="button" className="btn-link secondary" onClick={() => setStep(1)} disabled={sendingOtp || verifyingOtp}>
                Change Details
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Register;

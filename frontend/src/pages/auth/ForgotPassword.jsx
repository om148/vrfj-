import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiMail, FiLock, FiCheckCircle, FiArrowLeft } from "react-icons/fi";
import "../../styles/pages/login.css";

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1 = Email, 2 = OTP, 3 = New Password
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

    const handleSendOTP = async (e) => {
        e.preventDefault();
        if (!email) return toast.warning("Please enter your email");
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/users/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim().toLowerCase() }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to send OTP");

            toast.success("Verification code sent to your email!");
            setStep(2);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        if (!otp) return toast.warning("Please enter the verification code");
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/users/verify-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim().toLowerCase(), code: otp.trim() }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Invalid verification code");

            toast.success("Code verified! Set your new password.");
            setStep(3);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword.length < 6) return toast.warning("Password must be at least 6 characters");
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/users/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    email: email.trim().toLowerCase(), 
                    otp: otp.trim(), // IMPORTANT: Send OTP for security verification
                    newPassword 
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to reset password");

            toast.success("Password reset successful! You can now log in.");
            navigate("/login", { state: { alert: "Password updated successfully. Please log in." } });
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <Link to="/login" className="back-link" style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', color: '#a98b50', textDecoration: 'none', fontSize: '14px' }}>
                    <FiArrowLeft /> Back to Login
                </Link>

                {step === 1 && (
                    <>
                        <h2>Forgot Password</h2>
                        <p style={{ color: "#666", marginBottom: "20px", fontSize: "14px", lineHeight: "1.5" }}>
                            Enter your registered email and we'll send you a code to reset your password.
                        </p>
                        <form onSubmit={handleSendOTP}>
                            <div className="input-group">
                                <FiMail className="input-icon" />
                                <input 
                                    type="email" 
                                    placeholder="Registered Email" 
                                    required 
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                />
                            </div>
                            <button type="submit" className="login-btn" disabled={loading}>
                                {loading ? "Sending..." : "Send Verification Code"}
                            </button>
                        </form>
                    </>
                )}

                {step === 2 && (
                    <>
                        <h2>Verify Code</h2>
                        <p style={{ color: "#666", marginBottom: "20px", fontSize: "14px", lineHeight: "1.5" }}>
                            Enter the 6-digit code sent to <strong>{email}</strong>.
                        </p>
                        <form onSubmit={handleVerifyOTP}>
                            <div className="input-group">
                                <FiCheckCircle className="input-icon" />
                                <input 
                                    type="text" 
                                    placeholder="6-Digit Code" 
                                    required 
                                    value={otp} 
                                    onChange={(e) => setOtp(e.target.value)} 
                                />
                            </div>
                            <button type="submit" className="login-btn" disabled={loading}>
                                {loading ? "Verifying..." : "Verify Code"}
                            </button>
                            <p style={{ marginTop: "15px", fontSize: "13px" }}>
                                Didn't get it? <span style={{ cursor: "pointer", color: "#a98b50" }} onClick={() => setStep(1)}>Change email</span>
                            </p>
                        </form>
                    </>
                )}

                {step === 3 && (
                    <>
                        <h2>Set New Password</h2>
                        <p style={{ color: "#666", marginBottom: "20px", fontSize: "14px", lineHeight: "1.5" }}>
                            Please enter a strong new password for your account.
                        </p>
                        <form onSubmit={handleResetPassword}>
                            <div className="input-group">
                                <FiLock className="input-icon" />
                                <input 
                                    type="password" 
                                    placeholder="New Password (min 6 chars)" 
                                    required 
                                    value={newPassword} 
                                    onChange={(e) => setNewPassword(e.target.value)} 
                                />
                            </div>
                            <button type="submit" className="login-btn" disabled={loading}>
                                {loading ? "Resetting..." : "Update Password"}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;

import React, { useState } from "react";
import axios from "axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);

  // ---------------------------
  // Step 1: Send reset code
  // ---------------------------
  const handleSendCode = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:4000/api/auth/forgot-password", {
        email,
      });
      setMessage(res.data.message || "✅ Reset code sent to your email!");
      setShowResetForm(true);
    } catch (err) {
      setError(err.response?.data?.message || "❌ Failed to send reset code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------
  // Step 2: Reset password
  // ---------------------------
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:4000/api/auth/reset-password", {
        email,
        code,
        new_password: newPassword, // ✅ backend expects "new_password"
      });

      setMessage(res.data.message || "✅ Password reset successful!");
      setShowResetForm(false);
      setEmail("");
      setCode("");
      setNewPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "❌ Failed to reset password. Check your code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "420px" }}>
      <div className="card shadow p-4 rounded-4">
        <h3 className="text-center mb-4">
          {showResetForm ? "Reset Your Password" : "Forgot Password"}
        </h3>

        {!showResetForm ? (
          <form onSubmit={handleSendCode}>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control mb-3"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button className="btn btn-primary w-100" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <label className="form-label">Verification Code</label>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter code from your email"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />

            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-control mb-3"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <button className="btn btn-success w-100" type="submit" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        {message && <p className="text-success mt-3 text-center">{message}</p>}
        {error && <p className="text-danger mt-3 text-center">{error}</p>}
      </div>
    </div>
  );
}

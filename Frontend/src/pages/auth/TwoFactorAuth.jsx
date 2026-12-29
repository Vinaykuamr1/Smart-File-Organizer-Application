import React, { useState } from "react";
import "./Auth.css";

function TwoFactorAuth({ onNavigate, onVerifySuccess }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = code.trim();
    if (cleaned.length !== 6) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }
    setError("");
    if (onVerifySuccess) {
      onVerifySuccess(cleaned);
    } else if (onNavigate) {
      onNavigate("dashboard");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div
          className="auth-brand"
          onClick={() => onNavigate && onNavigate("landing")}
        >
          <div className="auth-logo-box">▤</div>
          <span className="auth-brand-name">Smart File Organizer</span>
        </div>

        <h1 className="auth-title">Two-factor verification</h1>
        <p className="auth-subtitle">
          Enter the 6-digit code sent to your email or authenticator app.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="auth-field">
            <label className="auth-label" htmlFor="otp-code">
              Verification code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className="auth-input auth-otp-input"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Verify and continue
          </button>
        </form>

        <div className="auth-footer">
          <button
            type="button"
            className="auth-link"
            onClick={() => onNavigate && onNavigate("login")}
          >
            Back to sign in
          </button>
        </div>
      </div>
    </div>
  );
}

export default TwoFactorAuth;
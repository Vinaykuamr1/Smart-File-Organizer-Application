import React, { useState } from "react";
import "./Auth.css";

function TwoFactorAuth({ onNavigate, onVerifySuccess }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(onlyDigits);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Please enter the 6-digit code from Google Authenticator.");
      return;
    }
    setError("");
    if (onVerifySuccess) {
      onVerifySuccess(code);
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

        <h1 className="auth-title">Two-Factor Authentication</h1>
        <p className="auth-subtitle">
          Open Google Authenticator and enter the 6-digit verification code.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="auth-field">
            <label className="auth-label" htmlFor="otp-code">
              6-digit code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              className="auth-input auth-otp-input"
              placeholder="000000"
              value={code}
              onChange={handleChange}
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
            Back to Sign in
          </button>
        </div>
      </div>
    </div>
  );
}

export default TwoFactorAuth;
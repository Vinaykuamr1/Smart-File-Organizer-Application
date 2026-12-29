import React, { useState } from "react";
import "./Auth.css";

function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your registered email address.");
      return;
    }
    setError("");
    setSubmitted(true);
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

        <h1 className="auth-title">Reset your password</h1>
        <p className="auth-subtitle">
          Enter your email and we will send you a password reset link.
        </p>

        {submitted ? (
          <div className="auth-form">
            <div className="auth-success">
              Reset instructions have been sent to {email}.
            </div>
            <button
              type="button"
              className="auth-submit-btn"
              onClick={() => onNavigate && onNavigate("login")}
            >
              Back to Sign in
            </button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="auth-field">
              <label className="auth-label" htmlFor="forgot-email">
                Email address
              </label>
              <input
                id="forgot-email"
                type="email"
                className="auth-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="auth-submit-btn">
              Send reset link
            </button>
          </form>
        )}

        <div className="auth-footer">
          Remembered your password?{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => onNavigate && onNavigate("login")}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
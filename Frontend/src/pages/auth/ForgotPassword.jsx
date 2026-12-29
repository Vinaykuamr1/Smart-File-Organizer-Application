import React, { useState } from "react";
import "./Auth.css";

function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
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

        <h1 className="auth-title">Reset password</h1>
        <p className="auth-subtitle">
          Enter your email and we will send you a link to reset your password.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}
          {submitted && (
            <div className="auth-success">
              If an account exists for {email}, a reset link has been sent.
            </div>
          )}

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

        <div className="auth-footer">
          Remember your password?{" "}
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

export default ForgotPassword;
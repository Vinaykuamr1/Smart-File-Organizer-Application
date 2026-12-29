import React, { useState } from "react";
import "./Auth.css";

function Login({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setError("");
    if (onLoginSuccess) {
      onLoginSuccess({ email, requires2FA: true });
    } else if (onNavigate) {
      onNavigate("two-factor");
    }
  };

  const handleGoogleSignIn = () => {
    setError("");
    if (onNavigate) {
      onNavigate("two-factor");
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

        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to access your workspace.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <div className="auth-field">
            <label className="auth-label" htmlFor="login-email">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              className="auth-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <div className="auth-row-between">
              <label className="auth-label" htmlFor="login-password">
                Password
              </label>
              <button
                type="button"
                className="auth-link"
                onClick={() => onNavigate && onNavigate("forgot-password")}
              >
                Forgot password?
              </button>
            </div>
            <input
              id="login-password"
              type="password"
              className="auth-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Sign in
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button
          type="button"
          className="auth-google-btn"
          onClick={handleGoogleSignIn}
        >
          <span className="auth-google-icon">G</span>
          Sign in with Google
        </button>

        <div className="auth-footer">
          Don't have an account?{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => onNavigate && onNavigate("register")}
          >
            Create account
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
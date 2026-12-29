import React, { useState } from "react";
import { Layers } from "lucide-react";
import "./Auth.css";

function Login({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState("alex@studio.example");
  const [password, setPassword] = useState("•••••••••••");
  const [error, setError] = useState("");

  const handleUserSignIn = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setError("");
    if (onLoginSuccess) {
      onLoginSuccess({ email, role: "user" });
    } else if (onNavigate) {
      onNavigate("dashboard");
    }
  };

  const handleAdminDemo = () => {
    setError("");
    if (onLoginSuccess) {
      onLoginSuccess({
        email: "admin@studio.example",
        name: "Admin",
        role: "admin",
      });
    } else if (onNavigate) {
      onNavigate("dashboard");
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-hero">
        <div
          className="auth-hero-brand"
          onClick={() => onNavigate && onNavigate("landing")}
        >
          <div className="auth-hero-logo">
            <Layers size={20} strokeWidth={2} />
          </div>
          <span className="auth-hero-name">Smart File Organizer</span>
        </div>

        <div className="auth-hero-content">
          <div className="auth-hero-eyebrow">STUDIO WORKSPACE</div>
          <h2 className="auth-hero-title">
            Less sorting.
            <br />
            More finding.
          </h2>
          <p className="auth-hero-subtitle">
            Upload, classify and share your files from one workspace. AI
            suggestions help you find a home for every file.
          </p>
          <div className="auth-hero-pills">
            <span className="auth-hero-pill">AI organization</span>
            <span className="auth-hero-pill">Smart search</span>
            <span className="auth-hero-pill">Sharing</span>
          </div>
        </div>

        <div className="auth-hero-footer">
          SMART FILE ORGANIZER / STUDIO WORKSPACE
        </div>
      </div>

      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-eyebrow">SIGN IN</div>

          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">
            Sign in to access your Studio workspace.
          </p>

          <form className="auth-form" onSubmit={handleUserSignIn}>
            {error && <div className="auth-error">{error}</div>}

            <div className="auth-field">
              <label className="auth-label" htmlFor="login-email">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className="auth-input"
                placeholder="alex@studio.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="auth-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="auth-forgot-row">
              <button
                type="button"
                className="auth-link"
                onClick={() => onNavigate && onNavigate("forgot-password")}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="auth-btn-primary">
              Sign in as user
            </button>

            <button
              type="button"
              className="auth-btn-secondary"
              onClick={handleAdminDemo}
            >
              Open admin demo
            </button>
          </form>

          <div className="auth-footer">
            <span>New to Smart File Organizer?</span>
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
    </div>
  );
}

export default Login;
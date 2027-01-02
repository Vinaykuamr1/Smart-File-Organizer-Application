import React, { useState } from "react";
import { Layers } from "lucide-react";
import { signup } from "../../services/api";
import "./Auth.css";

function Register({ onNavigate, onRegisterSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await signup({ name, email, password });
      const data = res.data;

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      const userData = data.user || { name, email, role: data.role || "user" };

      if (onRegisterSuccess) {
        onRegisterSuccess(userData);
      } else if (onNavigate) {
        onNavigate("dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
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
          <div className="auth-eyebrow">CREATE ACCOUNT</div>

          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">
            Create a workspace account to start organizing your files.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="auth-field">
              <label className="auth-label" htmlFor="register-name">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                className="auth-input"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="register-email">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                className="auth-input"
                placeholder="alex@studio.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="register-password">
                Password
              </label>
              <input
                id="register-password"
                type="password"
                className="auth-input"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
              <span className="auth-hint">
                Use at least 8 characters for your password.
              </span>
            </div>

            <button
              type="submit"
              className="auth-btn-primary"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="auth-footer">
            <span>Already have an account?</span>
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
    </div>
  );
}

export default Register;
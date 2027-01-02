import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Layers } from "lucide-react";
import { login, googleLogin } from "../../services/api";
import "./Auth.css";

function Login({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await login({ email, password });
      if (res.data?.token) {
        localStorage.setItem("token", res.data.token);
      }
      if (res.data?.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        if (onLoginSuccess) onLoginSuccess(res.data.user);
      }
      if (onNavigate) onNavigate("dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setLoading(true);

    try {
      const res = await googleLogin({
        credential: credentialResponse.credential,
      });
      if (res.data?.token) {
        localStorage.setItem("token", res.data.token);
      }
      if (res.data?.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        if (onLoginSuccess) onLoginSuccess(res.data.user);
      }
      if (onNavigate) onNavigate("dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Google sign-in failed. Please try again."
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
          <div className="auth-eyebrow">SIGN IN</div>

          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">
            Enter your credentials to access your workspace.
          </p>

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
                disabled={loading}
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
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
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

            <button
              type="submit"
              className="auth-btn-primary"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-google-wrap">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError("Google sign-in failed.")}
              width="388"
            />
          </div>

          <div className="auth-footer">
            <span>Don&apos;t have an account?</span>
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
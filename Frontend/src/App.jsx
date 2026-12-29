import React, { useState } from "react";
import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import TwoFactorAuth from "./pages/auth/TwoFactorAuth";
import Dashboard from "./pages/user/Dashboard";

function App() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    setPage("landing");
  };

  if (page === "login") {
    return (
      <Login
        onNavigate={setPage}
        onLoginSuccess={handleAuthSuccess}
      />
    );
  }

  if (page === "register") {
    return (
      <Register
        onNavigate={setPage}
        onRegisterSuccess={handleAuthSuccess}
      />
    );
  }

  if (page === "forgot-password") {
    return <ForgotPassword onNavigate={setPage} />;
  }

  if (page === "2fa") {
    return (
      <TwoFactorAuth
        onNavigate={setPage}
        onVerifySuccess={() => setPage("dashboard")}
      />
    );
  }

  if (page === "dashboard") {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return <Landing onNavigate={setPage} />;
}

export default App;
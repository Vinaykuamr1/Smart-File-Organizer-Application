import React, { useState } from "react";
import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import TwoFactorAuth from "./pages/auth/TwoFactorAuth";

function App() {
  const [page, setPage] = useState("landing");

  if (page === "login") {
    return <Login onNavigate={setPage} />;
  }
  if (page === "register") {
    return <Register onNavigate={setPage} />;
  }
  if (page === "forgot-password") {
    return <ForgotPassword onNavigate={setPage} />;
  }
  if (page === "two-factor") {
    return <TwoFactorAuth onNavigate={setPage} />;
  }
  if (page === "dashboard") {
    return (
      <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
        <h1>Dashboard Coming Next</h1>
        <button onClick={() => setPage("landing")}>Back to Landing</button>
      </div>
    );
  }

  return <Landing onNavigate={setPage} />;
}

export default App;
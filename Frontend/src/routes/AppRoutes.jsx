import React from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Landing from "../pages/Landing";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import TwoFactorAuth from "../pages/auth/TwoFactorAuth";
import Dashboard from "../pages/user/Dashboard";
import AllFiles from "../pages/user/AllFiles";
import Recent from "../pages/user/Recent";
import Favorites from "../pages/user/Favorites";
import SharedFiles from "../pages/user/SharedFiles";
import SmartReview from "../pages/user/SmartReview";
import RecycleBin from "../pages/user/RecycleBin";
import AdminOverview from "../pages/admin/AdminOverview";
import UserManagement from "../pages/admin/UserManagement";
import StorageManagement from "../pages/admin/StorageManagement";

function AppRoutes({ user, onAuthSuccess, onLogout }) {
  const navigate = useNavigate();

  const handleNavigate = (page) => {
    const routes = {
      landing: "/",
      login: "/login",
      register: "/register",
      forgot: "/forgot-password",
      "forgot-password": "/forgot-password",
      twofactor: "/two-factor",
      dashboard: "/dashboard",
      allfiles: "/all-files",
      recent: "/recent",
      favorites: "/favorites",
      shared: "/shared",
      smartreview: "/smart-review",
      recyclebin: "/recycle-bin",
      admin: "/admin",
      adminusers: "/admin/users",
      adminstorage: "/admin/storage",
    };
    navigate(routes[page] || "/");
  };

  return (
    <Routes>
      <Route path="/" element={<Landing onNavigate={handleNavigate} />} />
      <Route
        path="/login"
        element={
          <Login
            onNavigate={handleNavigate}
            onLoginSuccess={(u) => {
              onAuthSuccess(u);
              navigate("/dashboard");
            }}
          />
        }
      />
      <Route
        path="/register"
        element={
          <Register
            onNavigate={handleNavigate}
            onRegisterSuccess={(u) => {
              onAuthSuccess(u);
              navigate("/dashboard");
            }}
          />
        }
      />
      <Route
        path="/forgot-password"
        element={<ForgotPassword onNavigate={handleNavigate} />}
      />
      <Route
        path="/two-factor"
        element={<TwoFactorAuth onNavigate={handleNavigate} />}
      />
      <Route
        path="/dashboard"
        element={
          user ? (
            <Dashboard
              user={user}
              onLogout={onLogout}
              onNavigate={handleNavigate}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/all-files"
        element={user ? <AllFiles /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/recent"
        element={user ? <Recent /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/favorites"
        element={user ? <Favorites /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/shared"
        element={user ? <SharedFiles /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/smart-review"
        element={user ? <SmartReview /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/recycle-bin"
        element={user ? <RecycleBin /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/admin"
        element={user ? <AdminOverview /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/admin/users"
        element={user ? <UserManagement /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/admin/storage"
        element={user ? <StorageManagement /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
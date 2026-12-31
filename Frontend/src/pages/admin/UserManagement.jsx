import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers,
  Folder,
  ChevronDown,
  Search,
  Bell,
  User,
  Shield,
} from "lucide-react";
import "./AdminOverview.css";

const initialUsers = [
  {
    id: "u1",
    name: "Pavan Sai",
    email: "pavan@example.com",
    role: "admin",
    status: "Active",
    usedGb: 3.1,
    limitGb: 50,
    lastLogin: "Today, 10:15 AM",
  },
  {
    id: "u2",
    name: "Vinay Kumar",
    email: "vinay@example.com",
    role: "user",
    status: "Active",
    usedGb: 1.8,
    limitGb: 5,
    lastLogin: "Yesterday",
  },
  {
    id: "u3",
    name: "Ananya Rao",
    email: "ananya@example.com",
    role: "user",
    status: "Suspended",
    usedGb: 4.6,
    limitGb: 5,
    lastLogin: "Dec 20, 2026",
  },
];

function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleStatus = (id) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "Active" ? "Suspended" : "Active",
            }
          : user
      )
    );
  };

  const toggleRole = (id) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? {
              ...user,
              role: user.role === "admin" ? "user" : "admin",
            }
          : user
      )
    );
  };

  const adjustStorage = (id, delta) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? {
              ...user,
              limitGb: Math.max(1, user.limitGb + delta),
            }
          : user
      )
    );
  };

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.role.toLowerCase().includes(q) ||
      user.status.toLowerCase().includes(q)
    );
  });

  const totalUsed = users.reduce((sum, u) => sum + u.usedGb, 0).toFixed(1);
  const totalLimit = users.reduce((sum, u) => sum + u.limitGb, 0);
  const overallPercent = Math.min(100, Math.round((totalUsed / totalLimit) * 100));

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-logo">
            <Layers size={18} strokeWidth={2.2} />
          </div>
          <span className="admin-brand-name">Smart File Organizer</span>
        </div>

        <button type="button" className="admin-workspace-btn">
          <span className="admin-workspace-left">
            <Folder size={15} />
            <span>Admin workspace</span>
          </span>
          <ChevronDown size={15} />
        </button>

        <div className="admin-nav-label">Administration</div>
        <nav className="admin-nav">
          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin")}
          >
            Overview
          </button>
          <button
            type="button"
            className="admin-nav-item active"
            onClick={() => navigate("/admin/users")}
          >
            User management
          </button>
          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/storage")}
          >
            Activity logs
          </button>
          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/dashboard")}
          >
            Return to workspace
          </button>
        </nav>

        <div className="admin-storage-card">
          <div className="admin-storage-top">
            <span>Storage</span>
            <span>{overallPercent}%</span>
          </div>
          <div className="admin-storage-bar">
            <div
              className="admin-storage-fill"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <div className="admin-storage-meta">
            {totalUsed} GB used of {totalLimit} GB
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-search-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              type="text"
              className="admin-search"
              placeholder="Search users by name, email, role, or status"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <span className="admin-kbd">⌘ K</span>
          </div>

          <div className="admin-topbar-right">
            <button type="button" className="admin-icon-btn" aria-label="Notifications">
              <Bell size={16} />
            </button>
            <button type="button" className="admin-user-btn">
              <span className="admin-avatar">
                <User size={15} />
              </span>
              <span>Alex Morgan · Admin</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <div className="admin-content">
          <div className="admin-header">
            <div>
              <div className="admin-eyebrow">Admin / Users</div>
              <h1 className="admin-title">User management</h1>
              <p className="admin-subtitle">
                Manage account roles, access status, and per-user storage limits.
              </p>
            </div>

            <div className="admin-header-actions">
              <button
                type="button"
                className="admin-btn-outline"
                onClick={() => navigate("/admin/storage")}
              >
                Activity logs
              </button>
            </div>
          </div>

          <div className="admin-table-card">
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Storage</th>
                    <th>Last login</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const percent = Math.min(
                      100,
                      Math.round((user.usedGb / user.limitGb) * 100)
                    );
                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="admin-event-name">{user.name}</div>
                          <div className="admin-event-sub">{user.email}</div>
                        </td>
                        <td>
                          <span
                            className={`p-badge ${
                              user.role === "admin" ? "blue" : ""
                            }`}
                          >
                            <Shield size={11} style={{ marginRight: 4 }} />
                            {user.role}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`p-badge ${
                              user.status === "Active" ? "green" : "red"
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td>
                          <div className="admin-muted" style={{ fontWeight: 600 }}>
                            {user.usedGb} GB / {user.limitGb} GB ({percent}%)
                          </div>
                          <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                            <button
                              type="button"
                              className="admin-btn-outline"
                              style={{ padding: "4px 8px", fontSize: 12 }}
                              onClick={() => adjustStorage(user.id, -5)}
                            >
                              -5 GB
                            </button>
                            <button
                              type="button"
                              className="admin-btn-outline"
                              style={{ padding: "4px 8px", fontSize: 12 }}
                              onClick={() => adjustStorage(user.id, 5)}
                            >
                              +5 GB
                            </button>
                          </div>
                        </td>
                        <td className="admin-muted">{user.lastLogin}</td>
                        <td style={{ textAlign: "right" }}>
                          <div
                            style={{
                              display: "inline-flex",
                              gap: 8,
                              flexWrap: "wrap",
                              justifyContent: "flex-end",
                            }}
                          >
                            <button
                              type="button"
                              className="admin-btn-outline"
                              style={{ padding: "6px 12px", fontSize: 12 }}
                              onClick={() => toggleRole(user.id)}
                            >
                              {user.role === "admin" ? "Make user" : "Make admin"}
                            </button>
                            <button
                              type="button"
                              className="admin-btn-outline"
                              style={{ padding: "6px 12px", fontSize: 12 }}
                              onClick={() => toggleStatus(user.id)}
                            >
                              {user.status === "Active" ? "Suspend" : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default UserManagement;
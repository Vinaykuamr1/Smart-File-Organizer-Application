import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers,
  Folder,
  ChevronDown,
  Search,
  Bell,
  User,
} from "lucide-react";
import "./AdminOverview.css";

const storageBreakdown = [
  { label: "Documents", size: "12.8 GB", percent: 41 },
  { label: "Images", size: "8.1 GB", percent: 26 },
  { label: "Videos", size: "7.6 GB", percent: 24 },
  { label: "Other", size: "2.5 GB", percent: 8 },
];

const recentActivity = [
  {
    id: "a1",
    event: "File uploaded",
    category: "Upload",
    actor: "Alex Morgan",
    resource: "Q3 product roadmap.pdf",
    time: "Today, 10:42 AM",
  },
  {
    id: "a2",
    event: "Permission updated",
    category: "Sharing",
    actor: "Jamie Chen",
    resource: "Brand exploration.png",
    time: "Today, 9:34 AM",
  },
  {
    id: "a3",
    event: "Member invited",
    category: "Membership",
    actor: "Alex Morgan",
    resource: "Priya Shah",
    time: "Yesterday, 4:16 PM",
  },
];

function AdminOverview() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredActivity = recentActivity.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      item.event.toLowerCase().includes(q) ||
      item.actor.toLowerCase().includes(q) ||
      item.resource.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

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
            className="admin-nav-item active"
            onClick={() => navigate("/admin")}
          >
            Overview
          </button>
          <button
            type="button"
            className="admin-nav-item"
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
            <span>62%</span>
          </div>
          <div className="admin-storage-bar">
            <div className="admin-storage-fill" />
          </div>
          <div className="admin-storage-meta">31 GB used of 50 GB</div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-search-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              type="text"
              className="admin-search"
              placeholder="Search by name, extension, category, tag, or content"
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
              <div className="admin-eyebrow">Admin / Overview</div>
              <h1 className="admin-title">Admin dashboard</h1>
              <p className="admin-subtitle">
                Monitor workspace health, storage and recent activity.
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
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => navigate("/admin/users")}
              >
                Manage users
              </button>
            </div>
          </div>

          <div className="admin-kpi-grid">
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">Users</div>
              <div className="admin-kpi-value">12</div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">Storage used</div>
              <div className="admin-kpi-value">31 GB</div>
              <div className="admin-kpi-meta">62% of 50 GB quota</div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">Total files</div>
              <div className="admin-kpi-value">246</div>
              <div className="admin-kpi-meta">24 uploads this week</div>
            </div>
          </div>

          <section className="admin-card">
            <h2 className="admin-card-title">Storage by file type</h2>
            <p className="admin-card-sub">
              31 GB used of 50 GB workspace capacity
            </p>
            <div className="admin-storage-rows">
              {storageBreakdown.map((item) => (
                <div key={item.label} className="admin-storage-row">
                  <span className="admin-storage-type">{item.label}</span>
                  <div className="admin-storage-track">
                    <div
                      className="admin-storage-progress"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <span className="admin-storage-val">{item.size}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="admin-section-head">
              <h2 className="admin-section-title">Recent activity</h2>
              <button
                type="button"
                className="admin-btn-outline"
                onClick={() => navigate("/admin/storage")}
              >
                View activity
              </button>
            </div>

            <div className="admin-table-card">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Actor</th>
                      <th>Resource</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActivity.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-event-name">{item.event}</div>
                          <div className="admin-event-sub">{item.category}</div>
                        </td>
                        <td className="admin-muted">{item.actor}</td>
                        <td className="admin-muted">{item.resource}</td>
                        <td className="admin-muted">{item.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default AdminOverview;
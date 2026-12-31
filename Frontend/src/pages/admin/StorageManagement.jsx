import React, { useEffect, useRef, useState } from "react";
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

const initialLogs = [
  {
    id: "l1",
    event: "File uploaded",
    category: "Upload",
    actor: "Alex Morgan",
    resource: "Q3 product roadmap.pdf",
    time: "Today, 10:42 AM",
    range: "7d",
  },
  {
    id: "l2",
    event: "Permission updated",
    category: "Sharing",
    actor: "Jamie Chen",
    resource: "Brand exploration.png",
    time: "Today, 9:34 AM",
    range: "7d",
  },
  {
    id: "l3",
    event: "Member invited",
    category: "Membership",
    actor: "Alex Morgan",
    resource: "Priya Shah",
    time: "Yesterday, 4:16 PM",
    range: "7d",
  },
  {
    id: "l4",
    event: "File restored",
    category: "Recycle bin",
    actor: "Priya Shah",
    resource: "Research exports.zip",
    time: "Yesterday, 10:03 AM",
    range: "7d",
  },
];

const eventFilters = ["All events", "Upload", "Sharing", "Membership", "Recycle bin"];
const rangeOptions = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "all", label: "All time" },
];

function StorageManagement() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRange, setSelectedRange] = useState(rangeOptions[2]);
  const [selectedEvent, setSelectedEvent] = useState("All events");
  const [openDropdown, setOpenDropdown] = useState(null);
  const filterRowRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRowRef.current && !filterRowRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredLogs = initialLogs.filter((item) => {
    const matchesEvent =
      selectedEvent === "All events" || item.category === selectedEvent;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.event.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.actor.toLowerCase().includes(q) ||
      item.resource.toLowerCase().includes(q);
    return matchesEvent && matchesSearch;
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
            className="admin-nav-item"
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
            className="admin-nav-item active"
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
              <div className="admin-eyebrow">Admin / Activity</div>
              <h1 className="admin-title">Activity logs</h1>
              <p className="admin-subtitle">
                Review actions across the Studio workspace.
              </p>
            </div>

            <div className="admin-header-actions">
              <button
                type="button"
                className="admin-btn-outline"
                onClick={() => navigate("/admin/users")}
              >
                Manage users
              </button>
            </div>
          </div>

          <div className="admin-filter-row" ref={filterRowRef}>
            <div className="admin-filter-wrap">
              <button
                type="button"
                className="admin-filter-pill active"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === "range" ? null : "range"))
                }
              >
                <span>{selectedRange.label}</span>
                <ChevronDown size={14} />
              </button>

              {openDropdown === "range" && (
                <div className="admin-filter-menu">
                  {rangeOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`admin-filter-option ${
                        selectedRange.id === option.id ? "selected" : ""
                      }`}
                      onClick={() => {
                        setSelectedRange(option);
                        setOpenDropdown(null);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-filter-wrap">
              <button
                type="button"
                className="admin-filter-pill"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === "event" ? null : "event"))
                }
              >
                <span>{selectedEvent}</span>
                <ChevronDown size={14} />
              </button>

              {openDropdown === "event" && (
                <div className="admin-filter-menu">
                  {eventFilters.map((eventName) => (
                    <button
                      key={eventName}
                      type="button"
                      className={`admin-filter-option ${
                        selectedEvent === eventName ? "selected" : ""
                      }`}
                      onClick={() => {
                        setSelectedEvent(eventName);
                        setOpenDropdown(null);
                      }}
                    >
                      {eventName}
                    </button>
                  ))}
                </div>
              )}
            </div>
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
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="admin-muted" style={{ textAlign: "center", padding: 28 }}>
                        No activity logs match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-event-name">{item.event}</div>
                          <div className="admin-event-sub">{item.category}</div>
                        </td>
                        <td className="admin-muted">{item.actor}</td>
                        <td className="admin-muted">{item.resource}</td>
                        <td className="admin-muted">{item.time}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default StorageManagement;
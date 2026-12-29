import React from "react";

const userLinks = [
  { id: "dashboard", label: "Dashboard" },
  { id: "all-files", label: "All Files" },
  { id: "favorites", label: "Favorites" },
  { id: "shared", label: "Shared Files" },
  { id: "recycle-bin", label: "Recycle Bin" },
  { id: "profile", label: "Profile" },
];

const adminLinks = [
  { id: "admin-overview", label: "Admin Overview" },
  { id: "user-management", label: "User Management" },
  { id: "storage-management", label: "Storage Management" },
];

function Sidebar({ activePage = "dashboard", onNavigate, role = "user" }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Smart File Organizer</div>

      <div className="sidebar-section-label">Workspace</div>
      <nav className="sidebar-nav">
        {userLinks.map((link) => (
          <button
            key={link.id}
            type="button"
            className={`sidebar-link ${activePage === link.id ? "active" : ""}`}
            onClick={() => onNavigate && onNavigate(link.id)}
          >
            {link.label}
          </button>
        ))}
      </nav>

      {role === "admin" && (
        <>
          <div className="sidebar-section-label">Admin</div>
          <nav className="sidebar-nav">
            {adminLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                className={`sidebar-link ${activePage === link.id ? "active" : ""}`}
                onClick={() => onNavigate && onNavigate(link.id)}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </>
      )}

      <div className="sidebar-footer">
        <button
          type="button"
          className="sidebar-link"
          onClick={() => onNavigate && onNavigate("logout")}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
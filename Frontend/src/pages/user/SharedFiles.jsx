import React, { useState } from "react";
import { FileText, Link2, Shield, Trash2 } from "lucide-react";
import "./Pages.css";

const initialShared = [
  {
    id: "s1",
    tab: "withMe",
    name: "API architecture spec.pdf",
    person: "vinay@team.example",
    permission: "View",
    status: "Active",
    updated: "Today, 11:05 AM",
  },
  {
    id: "s2",
    tab: "withMe",
    name: "Sprint review deck.pptx",
    person: "ananya@team.example",
    permission: "Edit",
    status: "Active",
    updated: "Yesterday",
  },
  {
    id: "s3",
    tab: "byMe",
    name: "Q3 product roadmap.pdf",
    person: "Public link",
    permission: "Download",
    status: "Active",
    updated: "Dec 26, 2026",
  },
  {
    id: "s4",
    tab: "byMe",
    name: "December budget.xlsx",
    person: "finance@team.example",
    permission: "View",
    status: "Expired",
    updated: "Dec 18, 2026",
  },
];

function SharedFiles() {
  const [activeTab, setActiveTab] = useState("withMe");
  const [items, setItems] = useState(initialShared);
  const [copiedId, setCopiedId] = useState(null);

  const visibleItems = items.filter((item) => item.tab === activeTab);

  const handleCopy = (item) => {
    const shareUrl = `${window.location.origin}/shared/${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handlePermissionChange = (id, newPermission) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, permission: newPermission } : item
      )
    );
  };

  const handleRevoke = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Workspace</div>
          <h1 className="page-title">Shared</h1>
          <p className="page-subtitle">
            Manage shared links, collaborators, and access permissions.
          </p>
        </div>
      </div>

      <div className="p-card">
        <div className="p-toolbar">
          <div className="p-tabs">
            <button
              type="button"
              className={`p-tab ${activeTab === "withMe" ? "active" : ""}`}
              onClick={() => setActiveTab("withMe")}
            >
              Shared with me
            </button>
            <button
              type="button"
              className={`p-tab ${activeTab === "byMe" ? "active" : ""}`}
              onClick={() => setActiveTab("byMe")}
            >
              Shared by me
            </button>
          </div>
        </div>

        <div className="p-table-wrap">
          <table className="p-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>{activeTab === "withMe" ? "Owner" : "Shared with"}</th>
                <th>Permission</th>
                <th>Link status</th>
                <th>Updated</th>
                <th style={{ width: 120, textAlign: "right" }} />
              </tr>
            </thead>
            <tbody>
              {visibleItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-empty">
                    No shared files in this section.
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="p-item-cell">
                        <span className="p-icon-box doc">
                          <FileText size={16} />
                        </span>
                        <span className="p-item-name">{item.name}</span>
                      </div>
                    </td>
                    <td className="p-muted">{item.person}</td>
                    <td>
                      {activeTab === "byMe" ? (
                        <select
                          value={item.permission}
                          onChange={(e) =>
                            handlePermissionChange(item.id, e.target.value)
                          }
                          aria-label={`Permission for ${item.name}`}
                          style={{
                            padding: "5px 8px",
                            borderRadius: 6,
                            border: "1px solid #d1d5db",
                            fontSize: 12,
                            fontWeight: 500,
                            color: "#111827",
                            backgroundColor: "#ffffff",
                            cursor: "pointer",
                          }}
                        >
                          <option value="View">Can view</option>
                          <option value="Download">Can download</option>
                          <option value="Edit">Can edit</option>
                        </select>
                      ) : (
                        <span className="p-badge blue">
                          <Shield size={11} style={{ marginRight: 4 }} />
                          {item.permission}
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`p-badge ${
                          item.status === "Active" ? "green" : "amber"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-muted">{item.updated}</td>
                    <td style={{ textAlign: "right" }}>
                      <div className="p-row-actions">
                        <button
                          type="button"
                          className="p-btn-secondary"
                          onClick={() => handleCopy(item)}
                        >
                          <Link2 size={13} />
                          {copiedId === item.id ? "Copied" : "Copy"}
                        </button>
                        {activeTab === "byMe" && (
                          <button
                            type="button"
                            className="p-icon-btn"
                            onClick={() => handleRevoke(item.id)}
                            aria-label="Revoke access"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SharedFiles;
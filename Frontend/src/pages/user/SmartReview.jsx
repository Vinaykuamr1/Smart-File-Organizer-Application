import React, { useState } from "react";
import { Sparkles, Check, X, Copy, Trash2 } from "lucide-react";
import "./Pages.css";

const initialSuggestions = [
  {
    id: "ai1",
    name: "invoice_dec_2026.pdf",
    currentFolder: "Uploads",
    suggestedCategory: "Finance",
    suggestedTag: "Invoice",
    confidence: "96%",
  },
  {
    id: "ai2",
    name: "wireframe_home_v2.png",
    currentFolder: "Product",
    suggestedCategory: "Design assets",
    suggestedTag: "UI",
    confidence: "92%",
  },
  {
    id: "ai3",
    name: "demo_recording_final.mp4",
    currentFolder: "Uploads",
    suggestedCategory: "Videos",
    suggestedTag: "Demo",
    confidence: "89%",
  },
];

const initialDuplicates = [
  {
    id: "d1",
    hash: "sha256:9f82...a14c",
    size: "2.4 MB",
    files: [
      { id: "d1a", path: "Product/Q3 product roadmap.pdf", date: "Dec 29, 2026" },
      { id: "d1b", path: "Uploads/Q3 product roadmap (copy).pdf", date: "Dec 28, 2026" },
    ],
  },
  {
    id: "d2",
    hash: "sha256:41bc...7e02",
    size: "8.1 MB",
    files: [
      { id: "d2a", path: "Design assets/Brand exploration.png", date: "Dec 29, 2026" },
      { id: "d2b", path: "Operations/Brand exploration.png", date: "Dec 21, 2026" },
    ],
  },
];

function SmartReview() {
  const [activeTab, setActiveTab] = useState("suggestions");
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const [duplicates, setDuplicates] = useState(initialDuplicates);

  const handleResolveSuggestion = (id) => {
    setSuggestions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResolveDuplicate = (groupId) => {
    setDuplicates((prev) => prev.filter((group) => group.id !== groupId));
  };

  const totalPending = suggestions.length + duplicates.length;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Manage</div>
          <h1 className="page-title">Smart review</h1>
          <p className="page-subtitle">
            Confirm AI-suggested categories and resolve hash-detected duplicate files.
          </p>
        </div>
      </div>

      <div className="p-notice">
        <span>
          <Sparkles size={15} style={{ marginRight: 8, verticalAlign: "text-bottom" }} />
          <strong>{totalPending} items</strong> need your review ({suggestions.length} suggestions, {duplicates.length} duplicate sets)
        </span>
      </div>

      <div className="p-card">
        <div className="p-toolbar">
          <div className="p-tabs">
            <button
              type="button"
              className={`p-tab ${activeTab === "suggestions" ? "active" : ""}`}
              onClick={() => setActiveTab("suggestions")}
            >
              AI suggestions ({suggestions.length})
            </button>
            <button
              type="button"
              className={`p-tab ${activeTab === "duplicates" ? "active" : ""}`}
              onClick={() => setActiveTab("duplicates")}
            >
              Duplicate sets ({duplicates.length})
            </button>
          </div>
        </div>

        {activeTab === "suggestions" ? (
          suggestions.length === 0 ? (
            <div className="p-empty">All AI suggestions have been reviewed.</div>
          ) : (
            <div className="p-table-wrap">
              <table className="p-table">
                <thead>
                  <tr>
                    <th>File</th>
                    <th>Suggested folder</th>
                    <th>Tag</th>
                    <th>Confidence</th>
                    <th style={{ width: 180, textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {suggestions.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="p-item-name">{item.name}</div>
                        <div className="p-item-sub">Currently in {item.currentFolder}</div>
                      </td>
                      <td>
                        <span className="p-badge green">{item.suggestedCategory}</span>
                      </td>
                      <td>
                        <span className="p-badge">{item.suggestedTag}</span>
                      </td>
                      <td className="p-muted">{item.confidence}</td>
                      <td style={{ textAlign: "right" }}>
                        <div className="p-row-actions">
                          <button
                            type="button"
                            className="p-btn-primary"
                            onClick={() => handleResolveSuggestion(item.id)}
                          >
                            <Check size={14} />
                            Accept
                          </button>
                          <button
                            type="button"
                            className="p-btn-secondary"
                            onClick={() => handleResolveSuggestion(item.id)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : duplicates.length === 0 ? (
          <div className="p-empty">No duplicate files detected.</div>
        ) : (
          <div>
            {duplicates.map((group) => (
              <div key={group.id} className="p-dup-group">
                <div className="p-dup-head">
                  <span>
                    <Copy size={14} style={{ marginRight: 6, verticalAlign: "text-bottom" }} />
                    Match {group.hash} · {group.size}
                  </span>
                  <button
                    type="button"
                    className="p-btn-danger"
                    onClick={() => handleResolveDuplicate(group.id)}
                  >
                    <Trash2 size={13} />
                    Remove duplicates
                  </button>
                </div>
                <table className="p-table">
                  <tbody>
                    {group.files.map((file, idx) => (
                      <tr key={file.id}>
                        <td>
                          <div className="p-item-name">{file.path}</div>
                        </td>
                        <td className="p-muted">{file.date}</td>
                        <td style={{ textAlign: "right" }}>
                          <span className={`p-badge ${idx === 0 ? "green" : "amber"}`}>
                            {idx === 0 ? "Keep" : "Duplicate"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SmartReview;
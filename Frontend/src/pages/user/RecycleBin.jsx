import React, { useState } from "react";
import { RotateCcw, Trash2, AlertTriangle } from "lucide-react";
import "./Pages.css";

const initialDeleted = [
  {
    id: "del1",
    name: "Old project brief.docx",
    origin: "Product",
    deletedAt: "Dec 27, 2026",
    size: "420 KB",
  },
  {
    id: "del2",
    name: "banner_draft_1.png",
    origin: "Design assets",
    deletedAt: "Dec 24, 2026",
    size: "3.2 MB",
  },
  {
    id: "del3",
    name: "temp_export.csv",
    origin: "Operations",
    deletedAt: "Dec 19, 2026",
    size: "94 KB",
  },
];

function RecycleBin() {
  const [items, setItems] = useState(initialDeleted);

  const handleRestore = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDeletePermanent = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEmptyBin = () => {
    setItems([]);
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Manage</div>
          <h1 className="page-title">Recycle bin</h1>
          <p className="page-subtitle">
            Restore deleted files or permanently remove them to free up storage.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="p-btn-danger"
            onClick={handleEmptyBin}
            disabled={items.length === 0}
          >
            <Trash2 size={15} />
            Empty recycle bin
          </button>
        </div>
      </div>

      <div className="p-notice warning">
        <span>
          <AlertTriangle size={15} style={{ marginRight: 8, verticalAlign: "text-bottom" }} />
          Items in the recycle bin are permanently deleted after 30 days.
        </span>
      </div>

      <div className="p-card">
        {items.length === 0 ? (
          <div className="p-empty">Your recycle bin is empty.</div>
        ) : (
          <div className="p-table-wrap">
            <table className="p-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Original location</th>
                  <th>Deleted date</th>
                  <th>Size</th>
                  <th style={{ width: 210, textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="p-item-name">{item.name}</td>
                    <td className="p-muted">{item.origin}</td>
                    <td className="p-muted">{item.deletedAt}</td>
                    <td className="p-muted">{item.size}</td>
                    <td style={{ textAlign: "right" }}>
                      <div className="p-row-actions">
                        <button
                          type="button"
                          className="p-btn-secondary"
                          onClick={() => handleRestore(item.id)}
                        >
                          <RotateCcw size={13} />
                          Restore
                        </button>
                        <button
                          type="button"
                          className="p-btn-danger"
                          onClick={() => handleDeletePermanent(item.id)}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecycleBin;
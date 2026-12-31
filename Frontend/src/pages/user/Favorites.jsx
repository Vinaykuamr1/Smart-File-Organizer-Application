import React, { useState } from "react";
import { FileText, Image, Folder, Star, Download } from "lucide-react";
import "./Pages.css";

const initialFavorites = [
  {
    id: "fav1",
    name: "Q3 product roadmap.pdf",
    folder: "Product",
    type: "doc",
    category: "Documents",
    modified: "Today, 10:42 AM",
    size: "2.4 MB",
  },
  {
    id: "fav2",
    name: "December budget.xlsx",
    folder: "Finance",
    type: "doc",
    category: "Documents",
    modified: "Yesterday",
    size: "186 KB",
  },
  {
    id: "fav3",
    name: "Design assets",
    folder: "Workspace root",
    type: "folder",
    category: "Folder",
    modified: "Dec 24, 2026",
    size: "38 files",
  },
  {
    id: "fav4",
    name: "Logo kit v3.png",
    folder: "Design assets",
    type: "img",
    category: "Images",
    modified: "Dec 20, 2026",
    size: "4.6 MB",
  },
];

function getIcon(type) {
  if (type === "folder") return <Folder size={16} />;
  if (type === "img") return <Image size={16} />;
  return <FileText size={16} />;
}

function Favorites() {
  const [items, setItems] = useState(initialFavorites);

  const removeFavorite = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Workspace</div>
          <h1 className="page-title">Favorites</h1>
          <p className="page-subtitle">
            Starred files and folders pinned for instant access.
          </p>
        </div>
      </div>

      <div className="p-card">
        {items.length === 0 ? (
          <div className="p-empty">
            No favorites yet. Star any file or folder to see it here.
          </div>
        ) : (
          <div className="p-table-wrap">
            <table className="p-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Modified</th>
                  <th>Size</th>
                  <th style={{ width: 90, textAlign: "right" }} />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="p-item-cell">
                        <span className={`p-icon-box ${item.type}`}>
                          {getIcon(item.type)}
                        </span>
                        <div>
                          <div className="p-item-name">{item.name}</div>
                          <div className="p-item-sub">{item.folder}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="p-badge">{item.category}</span>
                    </td>
                    <td className="p-muted">{item.modified}</td>
                    <td className="p-muted">{item.size}</td>
                    <td style={{ textAlign: "right" }}>
                      <div className="p-row-actions">
                        <button
                          type="button"
                          className="p-icon-btn starred"
                          onClick={() => removeFavorite(item.id)}
                          aria-label="Remove favorite"
                        >
                          <Star size={15} fill="currentColor" />
                        </button>
                        <button
                          type="button"
                          className="p-icon-btn"
                          aria-label="Download"
                        >
                          <Download size={15} />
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

export default Favorites;
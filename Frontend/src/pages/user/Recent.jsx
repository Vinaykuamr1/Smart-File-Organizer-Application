import React, { useEffect, useRef, useState } from "react";
import WorkspaceModal from "../../components/WorkspaceModal";
import {
  FileText,
  Image,
  Video,
  File,
  MoreHorizontal,
  Eye,
  Pencil,
  Download,
  Trash2,
} from "lucide-react";
import "./Pages.css";

const initialRecent = [
  {
    id: "r1",
    group: "Today",
    name: "Q3 product roadmap.pdf",
    folder: "Product",
    type: "doc",
    action: "Uploaded",
    time: "10:42 AM",
    size: "2.4 MB",
  },
  {
    id: "r2",
    group: "Today",
    name: "Brand exploration.png",
    folder: "Design assets",
    type: "img",
    action: "Edited",
    time: "9:18 AM",
    size: "8.1 MB",
  },
  {
    id: "r3",
    group: "Yesterday",
    name: "Onboarding walkthrough.mp4",
    folder: "Product",
    type: "vid",
    action: "Viewed",
    time: "Yesterday, 4:05 PM",
    size: "148 MB",
  },
  {
    id: "r4",
    group: "Yesterday",
    name: "December budget.xlsx",
    folder: "Finance",
    type: "doc",
    action: "Uploaded",
    time: "Yesterday, 11:30 AM",
    size: "186 KB",
  },
  {
    id: "r5",
    group: "Earlier this month",
    name: "Research exports.zip",
    folder: "Operations",
    type: "other",
    action: "Downloaded",
    time: "Dec 22, 2026",
    size: "34.7 MB",
  },
];

function getIcon(type) {
  if (type === "img") return <Image size={16} />;
  if (type === "vid") return <Video size={16} />;
  if (type === "doc") return <FileText size={16} />;
  return <File size={16} />;
}

function Recent() {
  const [items, setItems] = useState(initialRecent);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [modal, setModal] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleView = (item) => {
    setOpenMenuId(null);
    alert(`Viewing: ${item.name}\nFolder: ${item.folder}\nSize: ${item.size}`);
  };

  const handleEdit = (item) => {
    setOpenMenuId(null);
    setModal({ mode: "rename-file", target: item });
  };

  const handleDownload = (item) => {
    setOpenMenuId(null);
    setModal({ mode: "download", target: item });
  };

  const handleDelete = (id) => {
    setOpenMenuId(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const groups = ["Today", "Yesterday", "Earlier this month"];

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Workspace</div>
          <h1 className="page-title">Recent</h1>
          <p className="page-subtitle">
            Quickly pick up files you recently uploaded, viewed, or edited.
          </p>
        </div>
      </div>

      <div className="p-card" style={{ overflow: "visible" }}>
        {groups.map((group) => {
          const groupItems = items.filter((item) => item.group === group);
          if (groupItems.length === 0) return null;
          return (
            <div key={group}>
              <div className="p-group-title">{group}</div>
              <div className="p-table-wrap" style={{ overflow: "visible" }}>
                <table className="p-table">
                  <tbody>
                    {groupItems.map((item) => (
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
                          <span className="p-badge green">{item.action}</span>
                        </td>
                        <td className="p-muted">{item.time}</td>
                        <td className="p-muted">{item.size}</td>
                        <td style={{ width: 56, textAlign: "right" }}>
                          <div
                            className="action-menu-wrap"
                            ref={openMenuId === item.id ? menuRef : null}
                          >
                            <button
                              type="button"
                              className="p-icon-btn"
                              aria-label="More actions"
                              onClick={() =>
                                setOpenMenuId((prev) =>
                                  prev === item.id ? null : item.id
                                )
                              }
                            >
                              <MoreHorizontal size={16} />
                            </button>

                            {openMenuId === item.id && (
                              <div className="action-dropdown">
                                <button
                                  type="button"
                                  className="action-dropdown-item"
                                  onClick={() => handleView(item)}
                                >
                                  <Eye size={14} />
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="action-dropdown-item"
                                  onClick={() => handleEdit(item)}
                                >
                                  <Pencil size={14} />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="action-dropdown-item"
                                  onClick={() => handleDownload(item)}
                                >
                                  <Download size={14} />
                                  Download
                                </button>
                                <button
                                  type="button"
                                  className="action-dropdown-item danger"
                                  onClick={() => handleDelete(item.id)}
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <WorkspaceModal
          mode={modal.mode}
          initialValue={modal.target?.name || ""}
          fileMeta={
            modal.mode === "download" && modal.target
              ? `${modal.target.name} · ${modal.target.size}`
              : ""
          }
          onClose={() => setModal(null)}
          onSubmit={(newValue) => {
            if (modal.mode === "rename-file") {
              setItems((prev) =>
                prev.map((entry) =>
                  entry.id === modal.target.id
                    ? { ...entry, name: newValue }
                    : entry
                )
              );
            } else if (modal.mode === "download") {
              alert(`Downloading ${modal.target.name}`);
            }
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

export default Recent;
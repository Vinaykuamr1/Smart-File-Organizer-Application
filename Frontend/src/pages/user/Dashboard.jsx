import React, { useEffect, useRef, useState } from "react";
import WorkspaceModal from "../../components/WorkspaceModal";
import { downloadFile } from "../../utils/downloadFile";
import {
  Layers,
  LayoutGrid,
  FileText,
  Clock,
  Star,
  Share2,
  Sparkles,
  Trash2,
  Search,
  Bell,
  ChevronDown,
  Plus,
  Upload,
  Folder,
  MoreHorizontal,
  ArrowRight,
  SlidersHorizontal,
  List,
  Grid2x2,
  Image as ImageIcon,
  Film,
  Archive,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Download,
  LogOut,
} from "lucide-react";
import AllFiles from "./AllFiles";
import Recent from "./Recent";
import Favorites from "./Favorites";
import SharedFiles from "./SharedFiles";
import SmartReview from "./SmartReview";
import RecycleBin from "./RecycleBin";
import UploadFiles from "./UploadFiles";
import "./Dashboard.css";

const INITIAL_FOLDERS = [
  { id: 1, name: "Product", count: "24 files", tone: "folder-green" },
  { id: 2, name: "Design assets", count: "38 files", tone: "folder-purple" },
  { id: 3, name: "Finance", count: "16 files", tone: "folder-amber" },
  { id: 4, name: "Operations", count: "12 files", tone: "folder-blue" },
];

const INITIAL_FILES = [
  {
    id: 1,
    name: "Q3 product roadmap.pdf",
    folder: "Product",
    category: "Documents",
    tag: "Planning",
    modified: "Today, 10:42 AM",
    size: "2.4 MB",
    iconClass: "icon-doc",
    iconType: "doc",
  },
  {
    id: 2,
    name: "Brand exploration.png",
    folder: "Design assets",
    category: "Images",
    tag: "Brand",
    modified: "Today, 9:18 AM",
    size: "8.1 MB",
    iconClass: "icon-img",
    iconType: "img",
  },
  {
    id: 3,
    name: "Onboarding walkthrough.mp4",
    folder: "Product",
    category: "Videos",
    tag: "Onboarding",
    modified: "Yesterday",
    size: "148 MB",
    iconClass: "icon-vid",
    iconType: "vid",
  },
  {
    id: 4,
    name: "December budget.xlsx",
    folder: "Finance",
    category: "Documents",
    tag: "Budget",
    modified: "Yesterday",
    size: "186 KB",
    iconClass: "icon-doc",
    iconType: "doc",
  },
  {
    id: 5,
    name: "Research exports.zip",
    folder: "Operations",
    category: "Other",
    tag: "Research",
    modified: "Dec 22, 2026",
    size: "34.7 MB",
    iconClass: "icon-other",
    iconType: "other",
  },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    text: "Storage is at 62% (31 GB of 50 GB used).",
    time: "Just now",
  },
  {
    id: 2,
    text: "5 items are waiting in Smart review.",
    time: "1 hour ago",
  },
  {
    id: 3,
    text: "Q3 product roadmap.pdf was updated today.",
    time: "Today, 10:42 AM",
  },
];

function renderFileIcon(iconType) {
  if (iconType === "img") return <ImageIcon size={16} strokeWidth={1.8} />;
  if (iconType === "vid") return <Film size={16} strokeWidth={1.8} />;
  if (iconType === "other") return <Archive size={16} strokeWidth={1.8} />;
  return <FileText size={16} strokeWidth={1.8} />;
}

function Dashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState("overview");
  const [activeFilter, setActiveFilter] = useState("All types");
  const [searchQuery, setSearchQuery] = useState("");
  const [folders, setFolders] = useState(INITIAL_FOLDERS);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [viewMode, setViewMode] = useState("list");
  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [modal, setModal] = useState(null);
  const menuRef = useRef(null);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user?.name || user?.email?.split("@")[0] || "Alex Morgan";
  const initial = displayName.charAt(0).toUpperCase();

  const filteredFiles = files.filter((file) => {
    const query = searchQuery.trim().toLowerCase();
    const extension = file.name.includes(".")
      ? file.name.split(".").pop().toLowerCase()
      : "";
    const matchesSearch =
      !query ||
      file.name.toLowerCase().includes(query) ||
      extension.includes(query.replace(/^\./, "")) ||
      file.folder.toLowerCase().includes(query) ||
      file.category.toLowerCase().includes(query) ||
      file.tag.toLowerCase().includes(query);

    const matchesFilter =
      activeFilter === "All types" || file.category === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const allSelected =
    filteredFiles.length > 0 &&
    filteredFiles.every((f) => selectedIds.includes(f.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredFiles.map((f) => f.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    setFiles((prev) => prev.filter((file) => !selectedIds.includes(file.id)));
    setSelectedIds([]);
  };

  const handleViewFile = (file) => {
    setOpenMenuId(null);
    alert(`Viewing: ${file.name}\nFolder: ${file.folder}\nSize: ${file.size}`);
  };

  const handleEditFile = (file) => {
    setOpenMenuId(null);
    setModal({ mode: "rename-file", target: file });
  };

  const handleDownloadFile = (file) => {
    setOpenMenuId(null);
    setModal({ mode: "download", target: file });
  };

  const handleDeleteFile = (id) => {
    setOpenMenuId(null);
    setFiles((prev) => prev.filter((file) => file.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleUploadComplete = (uploadedFiles, folder, tags) => {
    const newEntries = uploadedFiles.map((uploaded, index) => {
      const ext =
        uploaded.name.split(".").pop()?.toUpperCase().slice(0, 3) || "FILE";
      const isImage = ["PNG", "JPG", "JPE", "GIF", "WEB"].includes(ext);
      const isVideo = ["MP4", "MOV", "AVI", "MKV"].includes(ext);
      const category = isImage ? "Images" : isVideo ? "Videos" : "Documents";

      return {
        id: Date.now() + index,
        name: uploaded.name,
        folder: folder || "Product",
        category,
        tag: tags?.trim() || "Uploaded",
        modified: "Just now",
        size: `${(uploaded.size / (1024 * 1024)).toFixed(2)} MB`,
        iconClass: isImage ? "icon-img" : isVideo ? "icon-vid" : "icon-doc",
        iconType: isImage ? "img" : isVideo ? "vid" : "doc",
        rawFile: uploaded,
      };
    });
    setFiles((prev) => [...newEntries, ...prev]);
    setActiveNav("all");
  };

  const renderContent = () => {
    if (activeNav === "all") return <AllFiles />;
    if (activeNav === "recent") return <Recent />;
    if (activeNav === "favorites") return <Favorites />;
    if (activeNav === "shared") return <SharedFiles />;
    if (activeNav === "review") {
      return <SmartReview onBack={() => setActiveNav("overview")} />;
    }
    if (activeNav === "trash") return <RecycleBin />;
    if (activeNav === "upload") {
      return (
        <UploadFiles
          onCancel={() => setActiveNav("all")}
          onUploadComplete={handleUploadComplete}
        />
      );
    }

    return (
      <div className="studio-content">
        <div className="overview-header">
          <div>
            <div className="overview-eyebrow">WORKSPACE / OVERVIEW</div>
            <h1>Your workspace</h1>
            <p>Browse, organize, and find everything you've saved.</p>
          </div>

          <div className="overview-actions">
            <button
              type="button"
              className="btn-outline inline-btn"
              onClick={() => setModal({ mode: "create-folder" })}
            >
              <Plus size={16} strokeWidth={2} />
              <span>New folder</span>
            </button>
            <button
              type="button"
              className="btn-primary inline-btn"
              onClick={() => setActiveNav("upload")}
            >
              <Upload size={16} strokeWidth={2} />
              <span>Upload files</span>
            </button>
          </div>
        </div>

        <div className="review-banner">
          <div className="review-banner-left">
            <div className="review-icon">
              <Sparkles size={18} strokeWidth={1.8} />
            </div>
            <div>
              <div className="review-eyebrow">SMART REVIEW</div>
              <h3>5 items need your review</h3>
              <p>Confirm suggested categories and check for duplicate files.</p>
            </div>
          </div>

          <div className="review-banner-right">
            <div className="review-stat">
              <div className="review-stat-num">3</div>
              <div className="review-stat-label">Suggestions</div>
            </div>
            <div className="review-stat">
              <div className="review-stat-num">2</div>
              <div className="review-stat-label">Duplicate sets</div>
            </div>
            <button
              type="button"
              className="btn-primary inline-btn"
              onClick={() => setActiveNav("review")}
            >
              <span>Review items</span>
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          </div>
        </div>

        <section>
          <div className="section-heading-row">
            <h2>Pinned folders</h2>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => setActiveNav("all")}
            >
              <span>Browse folders</span>
              <ArrowRight size={15} strokeWidth={2} />
            </button>
          </div>

          <div className="pinned-grid">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="folder-card"
                onClick={() => setActiveNav("all")}
                style={{ cursor: "pointer" }}
              >
                <div className="folder-card-left">
                  <div className={`folder-icon-box ${folder.tone}`}>
                    <Folder size={18} strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="folder-name">{folder.name}</div>
                    <div className="folder-count">{folder.count}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Rename folder"
                  onClick={(e) => {
                    e.stopPropagation();
                    setModal({ mode: "rename-folder", target: folder });
                  }}
                >
                  <MoreHorizontal size={18} className="folder-dots" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="section-heading-row">
            <div>
              <h2>Recent files</h2>
              <div className="section-subtitle">
                Your latest uploads and updates.
              </div>
            </div>
            <button
              type="button"
              className="btn-outline inline-btn"
              onClick={() => setActiveNav("all")}
            >
              <ArrowRight size={15} strokeWidth={2} />
              <span>All files</span>
            </button>
          </div>

          <div className="files-card" style={{ overflow: "visible" }}>
            <div className="files-toolbar">
              <div className="filter-tabs">
                {["All types", "Documents", "Images", "Videos", "Other"].map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`filter-tab ${
                        activeFilter === tab ? "active" : ""
                      }`}
                      onClick={() => setActiveFilter(tab)}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>

              <div className="files-toolbar-right">
                <button type="button" className="btn-outline inline-btn">
                  <SlidersHorizontal size={14} strokeWidth={2} />
                  <span>Filters</span>
                </button>
                <div className="view-toggle">
                  <button
                    type="button"
                    className={`view-toggle-btn ${
                      viewMode === "list" ? "active" : ""
                    }`}
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                  >
                    <List size={15} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${
                      viewMode === "grid" ? "active" : ""
                    }`}
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                  >
                    <Grid2x2 size={15} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>

            {selectedIds.length > 0 && (
              <div className="bulk-bar">
                <span>{selectedIds.length} selected</span>
                <div className="bulk-actions">
                  <button
                    type="button"
                    className="bulk-btn danger"
                    onClick={handleDeleteSelected}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            )}

            {viewMode === "list" ? (
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        aria-label="Select all"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                      />{" "}
                      &nbsp; Name
                    </th>
                    <th>Category</th>
                    <th>Tags</th>
                    <th>Modified</th>
                    <th>Size</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFiles.map((file) => (
                    <tr key={file.id}>
                      <td>
                        <div className="file-row-info">
                          <input
                            type="checkbox"
                            aria-label={`Select ${file.name}`}
                            checked={selectedIds.includes(file.id)}
                            onChange={() => toggleSelect(file.id)}
                          />
                          <div className={`file-row-icon ${file.iconClass}`}>
                            {renderFileIcon(file.iconType)}
                          </div>
                          <div>
                            <div className="file-row-name">{file.name}</div>
                            <div className="file-row-folder">{file.folder}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`cat-pill cat-${file.category.toLowerCase()}`}
                        >
                          {file.category}
                        </span>
                      </td>
                      <td>
                        <span className="tag-pill">{file.tag}</span>
                      </td>
                      <td>{file.modified}</td>
                      <td>{file.size}</td>
                      <td style={{ textAlign: "right" }}>
                        <div
                          className="action-menu-wrap"
                          ref={openMenuId === file.id ? menuRef : null}
                        >
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label="More actions"
                            onClick={() =>
                              setOpenMenuId((prev) =>
                                prev === file.id ? null : file.id
                              )
                            }
                          >
                            <MoreHorizontal size={17} />
                          </button>

                          {openMenuId === file.id && (
                            <div className="action-dropdown">
                              <button
                                type="button"
                                className="action-dropdown-item"
                                onClick={() => handleViewFile(file)}
                              >
                                <Eye size={14} />
                                View
                              </button>
                              <button
                                type="button"
                                className="action-dropdown-item"
                                onClick={() => handleEditFile(file)}
                              >
                                <Pencil size={14} />
                                Edit
                              </button>
                              <button
                                type="button"
                                className="action-dropdown-item"
                                onClick={() => handleDownloadFile(file)}
                              >
                                <Download size={14} />
                                Download
                              </button>
                              <button
                                type="button"
                                className="action-dropdown-item danger"
                                onClick={() => handleDeleteFile(file.id)}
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
            ) : (
              <div className="files-grid">
                {filteredFiles.map((file) => (
                  <div key={file.id} className="file-grid-card">
                    <div className="grid-card-top">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(file.id)}
                        onChange={() => toggleSelect(file.id)}
                      />
                      <div
                        className="action-menu-wrap"
                        ref={openMenuId === file.id ? menuRef : null}
                      >
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="More actions"
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === file.id ? null : file.id
                            )
                          }
                        >
                          <MoreHorizontal size={16} />
                        </button>

                        {openMenuId === file.id && (
                          <div className="action-dropdown">
                            <button
                              type="button"
                              className="action-dropdown-item"
                              onClick={() => handleViewFile(file)}
                            >
                              <Eye size={14} />
                              View
                            </button>
                            <button
                              type="button"
                              className="action-dropdown-item"
                              onClick={() => handleEditFile(file)}
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              className="action-dropdown-item"
                              onClick={() => handleDownloadFile(file)}
                            >
                              <Download size={14} />
                              Download
                            </button>
                            <button
                              type="button"
                              className="action-dropdown-item danger"
                              onClick={() => handleDeleteFile(file.id)}
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      className={`grid-file-icon cat-${file.category.toLowerCase()}`}
                    >
                      {renderFileIcon(file.iconType)}
                    </div>
                    <div className="file-name">{file.name}</div>
                    <div className="file-folder">{file.folder}</div>
                    <div className="grid-card-footer">
                      <span
                        className={`cat-pill cat-${file.category.toLowerCase()}`}
                      >
                        {file.category}
                      </span>
                      <span className="muted-cell">{file.size}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="files-footer">
              <span>
                Showing 1–{filteredFiles.length} of {files.length} recent files
              </span>
              <div className="pagination">
                <button type="button" className="page-btn">
                  <ChevronLeft size={14} strokeWidth={2} />
                </button>
                <span>1 of 5</span>
                <button type="button" className="page-btn">
                  <ChevronRight size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="studio-shell">
      <aside className="studio-sidebar">
        <div className="studio-brand">
          <div className="studio-logo">
            <Layers size={18} strokeWidth={2} />
          </div>
          <span className="studio-brand-name">Smart File Organizer</span>
        </div>

        <div className="studio-nav-label">Workspace</div>
        <nav className="studio-nav">
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "overview" ? "active" : ""}`}
            onClick={() => setActiveNav("overview")}
          >
            <span className="studio-nav-item-left">
              <LayoutGrid size={17} strokeWidth={1.8} />
              <span>Overview</span>
            </span>
          </button>
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "all" ? "active" : ""}`}
            onClick={() => setActiveNav("all")}
          >
            <span className="studio-nav-item-left">
              <FileText size={17} strokeWidth={1.8} />
              <span>All files</span>
            </span>
          </button>
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "recent" ? "active" : ""}`}
            onClick={() => setActiveNav("recent")}
          >
            <span className="studio-nav-item-left">
              <Clock size={17} strokeWidth={1.8} />
              <span>Recent</span>
            </span>
          </button>
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "favorites" ? "active" : ""}`}
            onClick={() => setActiveNav("favorites")}
          >
            <span className="studio-nav-item-left">
              <Star size={17} strokeWidth={1.8} />
              <span>Favorites</span>
            </span>
          </button>
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "shared" ? "active" : ""}`}
            onClick={() => setActiveNav("shared")}
          >
            <span className="studio-nav-item-left">
              <Share2 size={17} strokeWidth={1.8} />
              <span>Shared</span>
            </span>
          </button>
        </nav>

        <div className="studio-nav-label">Manage</div>
        <nav className="studio-nav">
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "review" ? "active" : ""}`}
            onClick={() => setActiveNav("review")}
          >
            <span className="studio-nav-item-left">
              <Sparkles size={17} strokeWidth={1.8} />
              <span>Smart review</span>
            </span>
            <span className="studio-nav-badge">5</span>
          </button>
          <button
            type="button"
            className={`studio-nav-item ${activeNav === "trash" ? "active" : ""}`}
            onClick={() => setActiveNav("trash")}
          >
            <span className="studio-nav-item-left">
              <Trash2 size={17} strokeWidth={1.8} />
              <span>Recycle bin</span>
            </span>
          </button>
        </nav>

        <div className="studio-storage-card">
          <div className="studio-storage-top">
            <span>Storage</span>
            <span>62%</span>
          </div>
          <div className="studio-storage-bar">
            <div className="studio-storage-fill" />
          </div>
          <div className="studio-storage-meta">31 GB used of 50 GB</div>
        </div>
      </aside>

      <main className="studio-main">
        <header className="studio-topbar">
          <div className="studio-search-wrap">
            <Search size={16} className="studio-search-icon" />
            <input
              type="text"
              className="studio-search"
              placeholder="Search by name, extension, category, tag, or content"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <span className="studio-kbd">⌘ K</span>
          </div>

          <div className="studio-topbar-right">
            <div style={{ position: "relative" }} ref={notifRef}>
              <button
                type="button"
                className="studio-icon-btn"
                title="Notifications"
                aria-label="Notifications"
                onClick={() => setShowNotifications((prev) => !prev)}
              >
                <Bell size={17} strokeWidth={1.8} />
              </button>

              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    top: 44,
                    right: 0,
                    width: 280,
                    backgroundColor: "#ffffff",
                    border: "1px solid #e4eae7",
                    borderRadius: 10,
                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.12)",
                    padding: 12,
                    zIndex: 50,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 13,
                      color: "#11181c",
                      marginBottom: 8,
                    }}
                  >
                    Notifications
                  </div>
                  {INITIAL_NOTIFICATIONS.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        fontSize: 12,
                        color: "#3a4641",
                        padding: "8px 0",
                        borderBottom:
                          idx === INITIAL_NOTIFICATIONS.length - 1
                            ? "none"
                            : "1px solid #f0f3f1",
                      }}
                    >
                      <div>{item.text}</div>
                      <div
                        style={{
                          fontSize: 11,
                          color: "#7d8984",
                          marginTop: 2,
                        }}
                      >
                        {item.time}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ position: "relative" }} ref={userMenuRef}>
              <button
                type="button"
                className="studio-user-btn"
                onClick={() => setShowUserMenu((prev) => !prev)}
                aria-label="Profile menu"
              >
                <span className="studio-avatar">{initial}</span>
                <span>{displayName}</span>
                <ChevronDown size={15} strokeWidth={2} />
              </button>

              {showUserMenu && (
                <div
                  style={{
                    position: "absolute",
                    top: 44,
                    right: 0,
                    minWidth: 160,
                    backgroundColor: "#ffffff",
                    border: "1px solid #e4eae7",
                    borderRadius: 10,
                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.12)",
                    padding: 6,
                    zIndex: 50,
                  }}
                >
                  <button
                    type="button"
                    className="action-dropdown-item danger"
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "8px 10px",
                      borderRadius: 6,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                    onClick={() => {
                      setShowUserMenu(false);
                      if (onLogout) onLogout();
                    }}
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {renderContent()}
      </main>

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
            if (modal.mode === "create-folder") {
              setFolders((prev) => [
                {
                  id: Date.now(),
                  name: newValue,
                  count: "0 files",
                  tone: "folder-green",
                },
                ...prev,
              ]);
            } else if (modal.mode === "rename-file") {
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === modal.target.id ? { ...f, name: newValue } : f
                )
              );
            } else if (modal.mode === "rename-folder") {
              setFolders((prev) =>
                prev.map((folder) =>
                  folder.id === modal.target.id
                    ? { ...folder, name: newValue }
                    : folder
                )
              );
            } else if (modal.mode === "download") {
              downloadFile(modal.target);
            }
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

export default Dashboard;
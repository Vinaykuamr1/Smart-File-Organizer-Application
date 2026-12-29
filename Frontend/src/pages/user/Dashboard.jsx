import React, { useState } from "react";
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
} from "lucide-react";
import "./Dashboard.css";

const PINNED_FOLDERS = [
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
  const [files, setFiles] = useState(INITIAL_FILES);

  const displayName = user?.name || user?.email?.split("@")[0] || "Alex Morgan";
  const initial = displayName.charAt(0).toUpperCase();

  const filteredFiles = files.filter((file) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      file.name.toLowerCase().includes(query) ||
      file.folder.toLowerCase().includes(query) ||
      file.category.toLowerCase().includes(query) ||
      file.tag.toLowerCase().includes(query);

    const matchesFilter =
      activeFilter === "All types" || file.category === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const handleUpload = (e) => {
    const uploaded = e.target.files?.[0];
    if (!uploaded) return;
    const ext = uploaded.name.split(".").pop()?.toUpperCase().slice(0, 3) || "FILE";
    const isImage = ["PNG", "JPG", "JPE", "GIF", "WEB"].includes(ext);
    const isVideo = ["MP4", "MOV", "AVI", "MKV"].includes(ext);
    const category = isImage ? "Images" : isVideo ? "Videos" : "Documents";

    const newFile = {
      id: Date.now(),
      name: uploaded.name,
      folder: "Product",
      category,
      tag: "Uploaded",
      modified: "Just now",
      size: `${(uploaded.size / (1024 * 1024)).toFixed(2)} MB`,
      iconClass: isImage ? "icon-img" : isVideo ? "icon-vid" : "icon-doc",
      iconType: isImage ? "img" : isVideo ? "vid" : "doc",
    };
    setFiles((prev) => [newFile, ...prev]);
    e.target.value = "";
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
            <button type="button" className="studio-icon-btn" title="Notifications">
              <Bell size={17} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="studio-user-btn"
              onClick={onLogout}
              title="Sign out"
            >
              <span className="studio-avatar">{initial}</span>
              <span>{displayName}</span>
              <ChevronDown size={15} strokeWidth={2} />
            </button>
          </div>
        </header>

        <div className="studio-content">
          <div className="overview-header">
            <div>
              <div className="overview-eyebrow">WORKSPACE / OVERVIEW</div>
              <h1>Your workspace</h1>
              <p>Browse, organize, and find everything you've saved.</p>
            </div>

            <div className="overview-actions">
              <button type="button" className="btn-outline inline-btn">
                <Plus size={16} strokeWidth={2} />
                <span>New folder</span>
              </button>
              <label className="btn-primary inline-btn">
                <Upload size={16} strokeWidth={2} />
                <span>Upload files</span>
                <input type="file" hidden onChange={handleUpload} />
              </label>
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
              {PINNED_FOLDERS.map((folder) => (
                <div key={folder.id} className="folder-card">
                  <div className="folder-card-left">
                    <div className={`folder-icon-box ${folder.tone}`}>
                      <Folder size={18} strokeWidth={1.8} />
                    </div>
                    <div>
                      <div className="folder-name">{folder.name}</div>
                      <div className="folder-count">{folder.count}</div>
                    </div>
                  </div>
                  <MoreHorizontal size={18} className="folder-dots" />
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
                onClick={() => setActiveFilter("All types")}
              >
                <ArrowRight size={15} strokeWidth={2} />
                <span>All files</span>
              </button>
            </div>

            <div className="files-card">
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
                    <button type="button" className="view-toggle-btn active">
                      <List size={15} strokeWidth={2} />
                    </button>
                    <button type="button" className="view-toggle-btn">
                      <Grid2x2 size={15} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>

              <table className="recent-table">
                <thead>
                  <tr>
                    <th>
                      <input type="checkbox" aria-label="Select all" /> &nbsp; Name
                    </th>
                    <th>Category</th>
                    <th>Tags</th>
                    <th>Modified</th>
                    <th>Size</th>
                    <th />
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
                      <td>
                        <MoreHorizontal size={17} className="folder-dots" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="files-footer">
                <span>
                  Showing 1–{filteredFiles.length} of 24 recent files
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
      </main>
    </div>
  );
}

export default Dashboard;
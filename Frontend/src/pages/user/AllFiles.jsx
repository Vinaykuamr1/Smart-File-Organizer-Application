import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import WorkspaceModal from "../../components/WorkspaceModal";
import { downloadFile } from "../../utils/downloadFile";
import {
  FileText,
  Folder,
  Image,
  LayoutGrid,
  List,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  Video,
  File,
  Download,
  FolderInput,
  SlidersHorizontal,
  Eye,
  Pencil,
  Tag,
  History,
  X,
  Pin,
} from "lucide-react";
import "./AllFiles.css";

const initialFolders = [
  { id: "f1", name: "Product", count: 24, color: "#2563eb", bg: "#eff6ff", pinned: true },
  { id: "f2", name: "Design assets", count: 38, color: "#7c3aed", bg: "#f5f3ff", pinned: false },
  { id: "f3", name: "Finance", count: 16, color: "#d97706", bg: "#fffbeb", pinned: false },
  { id: "f4", name: "Operations", count: 12, color: "#0284c7", bg: "#f0f9ff", pinned: false },
];

const initialFiles = [
  {
    id: "1",
    name: "Q3 product roadmap.pdf",
    folder: "Product",
    category: "Documents",
    tag: "Planning",
    modified: "Today, 10:42 AM",
    size: "2.4 MB",
    favorite: true,
  },
  {
    id: "2",
    name: "Brand exploration.png",
    folder: "Design assets",
    category: "Images",
    tag: "Brand",
    modified: "Today, 9:18 AM",
    size: "8.1 MB",
    favorite: false,
  },
  {
    id: "3",
    name: "Onboarding walkthrough.mp4",
    folder: "Product",
    category: "Videos",
    tag: "Onboarding",
    modified: "Yesterday",
    size: "148 MB",
    favorite: false,
  },
  {
    id: "4",
    name: "December budget.xlsx",
    folder: "Finance",
    category: "Documents",
    tag: "Budget",
    modified: "Yesterday",
    size: "186 KB",
    favorite: true,
  },
  {
    id: "5",
    name: "Research exports.zip",
    folder: "Operations",
    category: "Other",
    tag: "Research",
    modified: "Dec 22, 2026",
    size: "34.7 MB",
    favorite: false,
  },
  {
    id: "6",
    name: "Customer interviews.docx",
    folder: "Product",
    category: "Documents",
    tag: "Research",
    modified: "Dec 21, 2026",
    size: "312 KB",
    favorite: false,
  },
];

const categories = ["All types", "Documents", "Images", "Videos", "Other"];

function getCategoryIcon(category) {
  if (category === "Images") return <Image size={16} />;
  if (category === "Videos") return <Video size={16} />;
  if (category === "Documents") return <FileText size={16} />;
  return <File size={16} />;
}

function AllFiles() {
  const [folders, setFolders] = useState(initialFolders);
  const [files, setFiles] = useState(initialFiles);
  const [activeCategory, setActiveCategory] = useState("All types");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeFolder, setActiveFolder] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const [openFolderMenuId, setOpenFolderMenuId] = useState(null);
  const [folderMenuPosition, setFolderMenuPosition] = useState({ top: 0, left: 0 });
  const [modal, setModal] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [moveTargetIds, setMoveTargetIds] = useState([]);
  const [moveDestination, setMoveDestination] = useState("Product");
  const [tagTargetFile, setTagTargetFile] = useState(null);
  const [tagInput, setTagInput] = useState("");
  const [versionFile, setVersionFile] = useState(null);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const folderMenuRef = useRef(null);
  const folderTriggerRef = useRef(null);

  useEffect(() => {
    if (!previewFile || !previewFile.rawFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(previewFile.rawFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [previewFile]);

  useEffect(() => {
    if (!openMenuId && !openFolderMenuId) return;

    const handleClickOutside = (e) => {
      if (
        openMenuId &&
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setOpenMenuId(null);
      }
      if (
        openFolderMenuId &&
        folderMenuRef.current &&
        !folderMenuRef.current.contains(e.target) &&
        folderTriggerRef.current &&
        !folderTriggerRef.current.contains(e.target)
      ) {
        setOpenFolderMenuId(null);
      }
    };

    const handleClose = () => {
      setOpenMenuId(null);
      setOpenFolderMenuId(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleClose, true);
    window.addEventListener("resize", handleClose);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleClose, true);
      window.removeEventListener("resize", handleClose);
    };
  }, [openMenuId, openFolderMenuId]);

  const sortedFolders = useMemo(() => {
    return [...folders].sort(
      (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
    );
  }, [folders]);

  const activeMenuFolder =
    folders.find((f) => f.id === openFolderMenuId) || null;

  const handleToggleFolderMenu = (e, folderId) => {
    e.stopPropagation();
    setOpenMenuId(null);
    if (openFolderMenuId === folderId) {
      setOpenFolderMenuId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    folderTriggerRef.current = e.currentTarget;
    setFolderMenuPosition({
      top: rect.bottom + 6,
      left: Math.max(8, rect.right - 150),
    });
    setOpenFolderMenuId(folderId);
  };

  const handleTogglePinFolder = (folderId) => {
    setOpenFolderMenuId(null);
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? { ...folder, pinned: !folder.pinned }
          : folder
      )
    );
  };

  const handleToggleMenu = (e, fileId) => {
    e.stopPropagation();
    setOpenFolderMenuId(null);
    if (openMenuId === fileId) {
      setOpenMenuId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    triggerRef.current = e.currentTarget;
    setMenuPosition({
      top: rect.bottom + 6,
      left: Math.max(8, rect.right - 160),
    });
    setOpenMenuId(fileId);
  };

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesFolder = !activeFolder || file.folder === activeFolder;
      const matchesCategory =
        activeCategory === "All types" || file.category === activeCategory;
      const query = searchQuery.trim().toLowerCase();
      const extension = file.name.includes(".")
        ? file.name.split(".").pop().toLowerCase()
        : "";
      const matchesSearch =
        !query ||
        file.name.toLowerCase().includes(query) ||
        extension.includes(query.replace(/^\./, "")) ||
        file.category.toLowerCase().includes(query) ||
        file.tag.toLowerCase().includes(query) ||
        file.folder.toLowerCase().includes(query);
      return matchesFolder && matchesCategory && matchesSearch;
    });
  }, [files, activeFolder, activeCategory, searchQuery]);

  const activeMenuFile = files.find((f) => f.id === openMenuId) || null;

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

  const toggleFavorite = (id) => {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === id ? { ...file, favorite: !file.favorite } : file
      )
    );
  };

  const handleViewFile = (file) => {
    setOpenMenuId(null);
    setPreviewFile(file);
  };

  const handleEditFile = (file) => {
    setOpenMenuId(null);
    setModal({ mode: "rename-file", target: file });
  };

  const handleOpenTagModal = (file) => {
    setOpenMenuId(null);
    setTagTargetFile(file);
    setTagInput(file.tag || "");
  };

  const handleSaveTag = () => {
    if (!tagTargetFile) return;
    const trimmed = tagInput.trim() || "General";
    setFiles((prev) =>
      prev.map((f) => (f.id === tagTargetFile.id ? { ...f, tag: trimmed } : f))
    );
    setTagTargetFile(null);
    setTagInput("");
  };

  const handleOpenMoveModal = (ids) => {
    setOpenMenuId(null);
    setMoveTargetIds(ids);
    setMoveDestination(folders[0]?.name || "Product");
  };

  const handleConfirmMove = () => {
    if (!moveTargetIds.length || !moveDestination) return;
    setFiles((prev) =>
      prev.map((f) =>
        moveTargetIds.includes(f.id) ? { ...f, folder: moveDestination } : f
      )
    );
    setSelectedIds([]);
    setMoveTargetIds([]);
  };

  const handleDeleteFolder = (folder) => {
    setOpenFolderMenuId(null);
    setFolders((prev) => prev.filter((item) => item.id !== folder.id));
    if (activeFolder === folder.name) {
      setActiveFolder(null);
    }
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

  const handleDeleteSelected = () => {
    setFiles((prev) => prev.filter((file) => !selectedIds.includes(file.id)));
    setSelectedIds([]);
  };

  const handleBulkDownload = () => {
    const firstSelected = files.find((f) => f.id === selectedIds[0]);
    if (!firstSelected) return;
    setModal({
      mode: "download",
      target:
        selectedIds.length === 1
          ? firstSelected
          : {
              ...firstSelected,
              name: `${selectedIds.length} selected files.txt`,
              size: `${selectedIds.length} items`,
            },
    });
  };

  const handleUploadChange = (e) => {
    const uploaded = Array.from(e.target.files || []);
    if (!uploaded.length) return;
    const newEntries = uploaded.map((file, index) => {
      let category = "Other";
      if (file.type.startsWith("image/")) category = "Images";
      else if (file.type.startsWith("video/")) category = "Videos";
      else if (
        file.type.includes("pdf") ||
        file.type.includes("document") ||
        file.type.includes("sheet") ||
        file.type.includes("text")
      ) {
        category = "Documents";
      }
      const sizeKb = file.size / 1024;
      const formattedSize =
        sizeKb >= 1024
          ? `${(sizeKb / 1024).toFixed(1)} MB`
          : `${Math.max(1, Math.round(sizeKb))} KB`;

      return {
        id: `u-${Date.now()}-${index}`,
        name: file.name,
        folder: activeFolder || "Product",
        category,
        tag: "New",
        modified: "Just now",
        size: formattedSize,
        favorite: false,
        rawFile: file,
      };
    });
    setFiles((prev) => [...newEntries, ...prev]);
    e.target.value = "";
  };

  const isPdf = previewFile?.name?.toLowerCase().endsWith(".pdf");

  return (
    <div className="allfiles-page">
      <div className="allfiles-header">
        <div>
          <div className="allfiles-breadcrumb">
            <button
              type="button"
              className="breadcrumb-btn"
              onClick={() => setActiveFolder(null)}
            >
              All files
            </button>
            {activeFolder && (
              <>
                <span className="breadcrumb-sep">/</span>
                <span className="breadcrumb-current">{activeFolder}</span>
              </>
            )}
          </div>
          <h1 className="allfiles-title">
            {activeFolder ? activeFolder : "All files"}
          </h1>
          <p className="allfiles-subtitle">
            Browse folders and manage everything in one place.
          </p>
        </div>

        <div className="allfiles-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setModal({ mode: "create-folder" })}
          >
            <Plus size={16} />
            New folder
          </button>
          <label className="btn-primary">
            <Upload size={16} />
            Upload files
            <input
              type="file"
              multiple
              hidden
              onChange={handleUploadChange}
            />
          </label>
        </div>
      </div>

      {!activeFolder && (
        <section className="folders-section">
          <div className="section-head">
            <h2 className="section-title">Folders</h2>
            <span className="section-count">{folders.length} folders</span>
          </div>
          <div className="folders-grid">
            {sortedFolders.map((folder) => (
              <div
                key={folder.id}
                className="folder-card"
                onClick={() => setActiveFolder(folder.name)}
              >
                <div
                  className="folder-icon-wrap"
                  style={{ backgroundColor: folder.bg, color: folder.color }}
                >
                  <Folder size={18} />
                </div>
                <div className="folder-info">
                  <span className="folder-name" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {folder.name}
                    {folder.pinned && (
                      <Pin
                        size={12}
                        style={{ color: "#0b5d44" }}
                        fill="currentColor"
                        aria-label="Pinned"
                      />
                    )}
                  </span>
                  <span className="folder-meta">{folder.count} files</span>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Folder options"
                  onClick={(e) => handleToggleFolderMenu(e, folder.id)}
                >
                  <MoreHorizontal size={16} className="folder-more" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="files-section">
        <div className="files-toolbar">
          <div className="category-tabs">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={`category-tab ${
                  activeCategory === category ? "active" : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="toolbar-right">
            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder="Search name, ext, category, tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button type="button" className="btn-filter">
              <SlidersHorizontal size={14} />
              Filters
            </button>

            <div className="view-toggle">
              <button
                type="button"
                className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
                onClick={() => setViewMode("list")}
                aria-label="List view"
              >
                <List size={15} />
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
              >
                <LayoutGrid size={15} />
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
                className="bulk-btn"
                onClick={() => handleOpenMoveModal(selectedIds)}
              >
                <FolderInput size={14} />
                Move
              </button>
              <button
                type="button"
                className="bulk-btn"
                onClick={handleBulkDownload}
              >
                <Download size={14} />
                Download
              </button>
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
          <div className="files-table-wrap">
            <table className="files-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Tag</th>
                  <th>Modified</th>
                  <th>Size</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No files match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredFiles.map((file) => (
                    <tr key={file.id}>
                      <td className="col-check">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(file.id)}
                          onChange={() => toggleSelect(file.id)}
                        />
                      </td>
                      <td>
                        <div className="file-name-cell">
                          <span
                            className={`file-icon cat-${file.category.toLowerCase()}`}
                          >
                            {getCategoryIcon(file.category)}
                          </span>
                          <div className="file-text">
                            <span className="file-name">{file.name}</span>
                            <span className="file-folder">{file.folder}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge cat-${file.category.toLowerCase()}`}
                        >
                          {file.category}
                        </span>
                      </td>
                      <td>
                        <span className="tag-pill">{file.tag}</span>
                      </td>
                      <td className="muted-cell">{file.modified}</td>
                      <td className="muted-cell">{file.size}</td>
                      <td className="col-actions">
                        <div className="action-menu-wrap">
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label="Toggle favorite"
                            onClick={() => toggleFavorite(file.id)}
                            style={{
                              color: file.favorite ? "#f59e0b" : undefined,
                              marginRight: 4,
                            }}
                          >
                            <Star
                              size={15}
                              fill={file.favorite ? "currentColor" : "none"}
                            />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label="More actions"
                            onClick={(e) => handleToggleMenu(e, file.id)}
                          >
                            <MoreHorizontal size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="files-grid">
            {filteredFiles.length === 0 ? (
              <div className="empty-state grid-empty">
                No files match your current filters.
              </div>
            ) : (
              filteredFiles.map((file) => (
                <div key={file.id} className="file-grid-card">
                  <div className="grid-card-top">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(file.id)}
                      onChange={() => toggleSelect(file.id)}
                    />
                    <div className="action-menu-wrap">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="More actions"
                        onClick={(e) => handleToggleMenu(e, file.id)}
                      >
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </div>
                  <div
                    className={`grid-file-icon cat-${file.category.toLowerCase()}`}
                  >
                    {getCategoryIcon(file.category)}
                  </div>
                  <div className="file-name">{file.name}</div>
                  <div className="file-folder">{file.folder}</div>
                  <div className="grid-card-footer">
                    <span
                      className={`badge cat-${file.category.toLowerCase()}`}
                    >
                      {file.category}
                    </span>
                    <span className="muted-cell">{file.size}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <div className="files-footer">
          Showing {filteredFiles.length} of {files.length} files
        </div>
      </section>

      {activeMenuFolder &&
        createPortal(
          <div
            ref={folderMenuRef}
            className="action-dropdown"
            style={{
              position: "fixed",
              top: folderMenuPosition.top,
              left: folderMenuPosition.left,
              right: "auto",
              zIndex: 9999,
            }}
          >
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => handleTogglePinFolder(activeMenuFolder.id)}
            >
              <Pin
                size={14}
                fill={activeMenuFolder.pinned ? "currentColor" : "none"}
              />
              {activeMenuFolder.pinned ? "Unpin" : "Pin"}
            </button>
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => {
                setOpenFolderMenuId(null);
                setModal({ mode: "rename-folder", target: activeMenuFolder });
              }}
            >
              <Pencil size={14} />
              Rename
            </button>
            <button
              type="button"
              className="action-dropdown-item danger"
              onClick={() => handleDeleteFolder(activeMenuFolder)}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>,
          document.body
        )}

      {activeMenuFile &&
        createPortal(
          <div
            ref={menuRef}
            className="action-dropdown"
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
              right: "auto",
              zIndex: 9999,
            }}
          >
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => handleViewFile(activeMenuFile)}
            >
              <Eye size={14} />
              View
            </button>
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => handleEditFile(activeMenuFile)}
            >
              <Pencil size={14} />
              Rename
            </button>
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => handleOpenTagModal(activeMenuFile)}
            >
              <Tag size={14} />
              Edit tag
            </button>
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => handleOpenMoveModal([activeMenuFile.id])}
            >
              <FolderInput size={14} />
              Move
            </button>
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => {
                setOpenMenuId(null);
                setVersionFile(activeMenuFile);
              }}
            >
              <History size={14} />
              Version history
            </button>
            <button
              type="button"
              className="action-dropdown-item"
              onClick={() => handleDownloadFile(activeMenuFile)}
            >
              <Download size={14} />
              Download
            </button>
            <button
              type="button"
              className="action-dropdown-item danger"
              onClick={() => handleDeleteFile(activeMenuFile.id)}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>,
          document.body
        )}

      {previewFile &&
        createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
              padding: 20,
            }}
            onClick={() => setPreviewFile(null)}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 680,
                backgroundColor: "#ffffff",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 18px",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>
                    {previewFile.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                    {previewFile.folder} · {previewFile.category} · {previewFile.size}
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setPreviewFile(null)}
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
              <div
                style={{
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 260,
                  backgroundColor: "#f9fafb",
                }}
              >
                {previewUrl && previewFile.category === "Images" ? (
                  <img
                    src={previewUrl}
                    alt={previewFile.name}
                    style={{ maxWidth: "100%", maxHeight: 420, borderRadius: 8 }}
                  />
                ) : previewUrl && previewFile.category === "Videos" ? (
                  <video
                    src={previewUrl}
                    controls
                    style={{ maxWidth: "100%", maxHeight: 420, borderRadius: 8 }}
                  />
                ) : previewUrl && isPdf ? (
                  <iframe
                    src={previewUrl}
                    title={previewFile.name}
                    style={{ width: "100%", height: 420, border: "none", borderRadius: 8 }}
                  />
                ) : (
                  <div style={{ textAlign: "center", color: "#4b5563" }}>
                    <div
                      className={`file-icon cat-${previewFile.category.toLowerCase()}`}
                      style={{ width: 52, height: 52, margin: "0 auto 12px" }}
                    >
                      {getCategoryIcon(previewFile.category)}
                    </div>
                    <p style={{ margin: "0 0 6px", fontWeight: 600, color: "#111827" }}>
                      {previewFile.name}
                    </p>
                    <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>
                      Modified: {previewFile.modified} · Tag: {previewFile.tag}
                    </p>
                    <p style={{ margin: "10px 0 0", fontSize: 12, color: "#9ca3af" }}>
                      Upload a local image, video, or PDF to preview live content.
                    </p>
                  </div>
                )}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  padding: "12px 18px",
                  borderTop: "1px solid #e5e7eb",
                }}
              >
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setPreviewFile(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    const target = previewFile;
                    setPreviewFile(null);
                    handleDownloadFile(target);
                  }}
                >
                  <Download size={15} />
                  Download
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {moveTargetIds.length > 0 &&
        createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
              padding: 20,
            }}
            onClick={() => setMoveTargetIds([])}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 400,
                backgroundColor: "#ffffff",
                borderRadius: 12,
                padding: 20,
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: "0 0 6px", fontSize: 16, color: "#111827" }}>
                Move {moveTargetIds.length}{" "}
                {moveTargetIds.length === 1 ? "file" : "files"}
              </h3>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: "#6b7280" }}>
                Choose a destination folder:
              </p>
              <select
                value={moveDestination}
                onChange={(e) => setMoveDestination(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                  marginBottom: 16,
                }}
              >
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.name}>
                    {folder.name}
                  </option>
                ))}
              </select>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setMoveTargetIds([])}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleConfirmMove}
                >
                  Move here
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {tagTargetFile &&
        createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
              padding: 20,
            }}
            onClick={() => setTagTargetFile(null)}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 380,
                backgroundColor: "#ffffff",
                borderRadius: 12,
                padding: 20,
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: "0 0 6px", fontSize: 16, color: "#111827" }}>
                Edit tag
              </h3>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#6b7280" }}>
                {tagTargetFile.name}
              </p>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="e.g. Planning, Finance, Work"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "9px 12px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                  marginBottom: 16,
                }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setTagTargetFile(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleSaveTag}
                >
                  Save tag
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {versionFile &&
        createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
              padding: 20,
            }}
            onClick={() => setVersionFile(null)}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 440,
                backgroundColor: "#ffffff",
                borderRadius: 12,
                padding: 20,
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: "0 0 4px", fontSize: 16, color: "#111827" }}>
                Version history
              </h3>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: "#6b7280" }}>
                {versionFile.name}
              </p>
              {[
                { v: "v3 (Current)", date: versionFile.modified, size: versionFile.size },
                { v: "v2", date: "Dec 20, 2026", size: "2.2 MB" },
                { v: "v1", date: "Dec 15, 2026", size: "1.9 MB" },
              ].map((ver) => (
                <div
                  key={ver.v}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 0",
                    borderBottom: "1px solid #f3f4f6",
                    fontSize: 13,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: "#111827" }}>{ver.v}</div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>
                      {ver.date} · {ver.size}
                    </div>
                  </div>
                  {ver.v !== "v3 (Current)" && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setVersionFile(null)}
                    >
                      Restore
                    </button>
                  )}
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setVersionFile(null)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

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
                  id: `f-${Date.now()}`,
                  name: newValue,
                  count: 0,
                  color: "#15803d",
                  bg: "#f0fdf4",
                  pinned: false,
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

export default AllFiles;
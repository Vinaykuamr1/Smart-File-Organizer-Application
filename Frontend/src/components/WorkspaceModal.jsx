import React, { useEffect, useState } from "react";
import "./WorkspaceModal.css";

function WorkspaceModal({
  mode,
  title,
  subtitle,
  initialValue = "",
  location = "Studio workspace / All files",
  fileMeta = "",
  onClose,
  onSubmit,
}) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue, mode]);

  if (!mode) return null;

  const isDownload = mode === "download";
  const isCreateFolder = mode === "create-folder";
  const isRenameFile = mode === "rename-file";
  const isRenameFolder = mode === "rename-folder";

  const heading =
    title ||
    (isCreateFolder
      ? "Create folder"
      : isRenameFile
      ? "Rename file"
      : isRenameFolder
      ? "Rename folder"
      : "Download file");

  const description =
    subtitle ||
    (isCreateFolder
      ? "Create a folder in Studio workspace."
      : isRenameFile
      ? "The original extension is kept when you rename the file."
      : isRenameFolder
      ? "Update the display name for this folder."
      : fileMeta);

  const labelText = isRenameFile ? "New name" : "Folder name";
  const buttonText = isCreateFolder
    ? "Create folder"
    : isDownload
    ? "Download"
    : "Save name";

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isDownload) {
      if (onSubmit) onSubmit();
      return;
    }
    const trimmed = value.trim();
    if (!trimmed) return;
    if (onSubmit) onSubmit(trimmed);
  };

  return (
    <div className="wm-overlay" onClick={onClose}>
      <div className="wm-card" onClick={(e) => e.stopPropagation()}>
        <div className="wm-header">
          <div>
            <h2 className="wm-title">{heading}</h2>
            {description && <p className="wm-subtitle">{description}</p>}
          </div>
          <button type="button" className="wm-close-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="wm-body">
          {!isDownload && (
            <div className="wm-field">
              <label htmlFor="wm-input">{labelText}</label>
              <input
                id="wm-input"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoFocus
              />
            </div>
          )}

          {isCreateFolder && (
            <div className="wm-field">
              <label htmlFor="wm-location">Location</label>
              <div id="wm-location" className="wm-readonly">
                {location}
              </div>
            </div>
          )}

          <div className="wm-footer">
            <button type="submit" className="wm-primary-btn">
              {buttonText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WorkspaceModal;
import React, { useState } from "react";
import { Upload } from "lucide-react";
import "./UploadFiles.css";

const folders = ["Product", "Design assets", "Finance", "Operations"];

function UploadFiles({ onCancel, onUploadComplete }) {
  const [selectedFolder, setSelectedFolder] = useState("Product");
  const [tags, setTags] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList) => {
    const uploaded = Array.from(fileList || []);
    if (!uploaded.length) return;
    if (onUploadComplete) {
      onUploadComplete(uploaded, selectedFolder, tags);
    } else if (onCancel) {
      onCancel();
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <div>
          <div className="upload-eyebrow">WORKSPACE / UPLOAD</div>
          <h1 className="upload-title">Upload files</h1>
          <p className="upload-subtitle">
            Add files and let AI suggest where they belong.
          </p>
        </div>

        <button
          type="button"
          className="upload-cancel-btn"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>

      <div className="upload-card">
        <div className="upload-options-row">
          <div className="upload-field">
            <label htmlFor="save-to">Save to</label>
            <select
              id="save-to"
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
            >
              {folders.map((folder) => (
                <option key={folder} value={folder}>
                  {folder}
                </option>
              ))}
            </select>
          </div>

          <div className="upload-field">
            <label htmlFor="classification">Classification</label>
            <div id="classification" className="upload-readonly-box">
              AI suggestions on
            </div>
          </div>

          <div className="upload-field">
            <label htmlFor="upload-tags">Tags</label>
            <input
              id="upload-tags"
              type="text"
              className="upload-tags-input"
              placeholder="e.g. Planning, Finance, Q4"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
        </div>

        <div
          className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="upload-tag">
            <Upload size={12} />
            <span>UPLOAD</span>
          </div>
          <h2 className="upload-drop-title">Drag and drop files here</h2>
          <p className="upload-drop-meta">
            PDF, images, video, spreadsheets and ZIP · Up to 250 MB per file
          </p>
          <label className="upload-browse-btn">
            Browse files
            <input
              type="file"
              multiple
              hidden
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        </div>
      </div>

      <div className="upload-notice">
        <div className="upload-notice-title">Duplicate detection is on</div>
        <div className="upload-notice-text">
          Uploads are checked against files already in this workspace.
        </div>
      </div>
    </div>
  );
}

export default UploadFiles;
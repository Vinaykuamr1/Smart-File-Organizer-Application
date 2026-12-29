import React from "react";
import { Layers } from "lucide-react";

function BrandMark({ variant = "light", onClick }) {
  return (
    <div
      className={`brand-mark brand-mark--${variant}`}
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <div className="brand-logo-box">
        <Layers size={20} strokeWidth={2} />
      </div>
      <span className="brand-logo-text">Smart File Organizer</span>
    </div>
  );
}

export default BrandMark;
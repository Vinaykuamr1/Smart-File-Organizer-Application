import React from "react";

const sampleLogs = [
  { id: 1, user: "Pavan", action: "Uploaded", file: "Q3 product roadmap.pdf", time: "Today, 10:42 AM" },
  { id: 2, user: "Pavan", action: "Edited", file: "Brand exploration.png", time: "Today, 9:18 AM" },
  { id: 3, user: "Pavan", action: "Viewed", file: "Onboarding walkthrough.mp4", time: "Yesterday, 4:05 PM" },
  { id: 4, user: "Pavan", action: "Downloaded", file: "Research exports.zip", time: "Dec 22, 2026" },
];

function ActivityLogs() {
  return (
    <div className="allfiles-page">
      <h1 className="allfiles-title">Activity Logs</h1>
      <p className="allfiles-subtitle" style={{ marginBottom: 20 }}>
        Track file uploads, downloads, edits, deletions, and sharing activities.
      </p>
      <div className="files-section">
        <table className="files-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Action</th>
              <th>File</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {sampleLogs.map((log) => (
              <tr key={log.id}>
                <td>{log.user}</td>
                <td><span className="tag-pill">{log.action}</span></td>
                <td>{log.file}</td>
                <td className="muted-cell">{log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ActivityLogs;
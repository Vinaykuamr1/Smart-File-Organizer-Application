export function downloadFile(file) {
  if (!file) return;

  if (file.url) {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name || "download";
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }

  if (file.rawFile instanceof File || file.rawFile instanceof Blob) {
    const objectUrl = URL.createObjectURL(file.rawFile);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = file.name || "download";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
    return;
  }

  const content = `File: ${file.name}\nFolder: ${file.folder || "Workspace"}\nSize: ${file.size || "Unknown"}\n`;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = file.name || "download.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
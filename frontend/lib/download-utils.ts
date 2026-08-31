/**
 * Robust cross-browser and mobile-compatible file download utility.
 * Creates a Blob, ObjectURL, attaches a temporary hidden anchor, clicks, removes anchor, and revokes URL.
 */
export function triggerFileDownload(content: string | Blob, filename: string, mimeType: string): boolean {
  if (typeof window === "undefined" || !document) return false;

  try {
    const blob = content instanceof Blob ? content : new Blob([content], { type: `${mimeType};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.setAttribute("download", filename);
    link.style.position = "fixed";
    link.style.left = "-9999px";
    link.style.top = "-9999px";
    link.style.opacity = "0";

    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      if (link.parentNode) {
        document.body.removeChild(link);
      }
      URL.revokeObjectURL(url);
    }, 250);

    return true;
  } catch (err) {
    console.error("File download failed:", err);
    return false;
  }
}

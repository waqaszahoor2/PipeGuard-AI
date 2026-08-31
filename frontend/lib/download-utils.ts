/**
 * Robust cross-browser and mobile-compatible file download utility.
 * Supports both Data URIs (for instant Playwright & mobile browser downloads)
 * and Blob URLs for large datasets.
 */
export function triggerFileDownload(content: string | Blob, filename: string, mimeType: string): boolean {
  if (typeof window === "undefined" || !document) return false;

  try {
    let url: string;
    const isString = typeof content === "string";

    if (isString && content.length < 2000000) {
      url = `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
    } else {
      const blob = content instanceof Blob ? content : new Blob([content], { type: `${mimeType};charset=utf-8;` });
      url = URL.createObjectURL(blob);
    }

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.setAttribute("download", filename);
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      if (link.parentNode) {
        document.body.removeChild(link);
      }
      if (url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
    }, 500);

    return true;
  } catch (err) {
    console.error("File download failed:", err);
    return false;
  }
}

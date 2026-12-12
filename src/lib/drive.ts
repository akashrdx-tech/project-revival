// Client-safe Google Drive link helpers (used by the admin form and the server).
const ID_PATTERN = "[A-Za-z0-9_-]{20,}";

export function extractDriveFileId(link: string): string | null {
  const trimmed = link.trim();
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.hostname !== "drive.google.com" && url.hostname !== "docs.google.com") return null;

  const pathMatch = new RegExp(`/d/(${ID_PATTERN})(?:/|$)`).exec(url.pathname);
  if (pathMatch?.[1]) return pathMatch[1];

  const idParam = url.searchParams.get("id");
  if (idParam && new RegExp(`^${ID_PATTERN}$`).test(idParam)) return idParam;

  return null;
}

export function drivePreviewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${fileId}/preview`;
}

export function driveViewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${fileId}/view`;
}

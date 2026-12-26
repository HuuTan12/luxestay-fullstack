export const DEFAULT_ROOM_IMAGE =
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=75";

export const getImageUrl = (
  hinhAnh,
  fallback = DEFAULT_ROOM_IMAGE,
  width = 800,
) => {
  if (!hinhAnh) return fallback;
  if (hinhAnh.startsWith("http")) {
    if (hinhAnh.includes("images.unsplash.com/")) {
      try {
        const url = new URL(hinhAnh);
        url.searchParams.set("auto", "format");
        url.searchParams.set("fit", "crop");
        url.searchParams.set("w", String(width));
        url.searchParams.set("q", "75");
        return url.toString();
      } catch {
        return hinhAnh;
      }
    }
    return hinhAnh;
  }
  const base = import.meta.env.VITE_ASSET_URL || "";
  return `${base}${hinhAnh.startsWith("/") ? "" : "/"}${hinhAnh}`;
};

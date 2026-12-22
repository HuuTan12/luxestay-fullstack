export const DEFAULT_ROOM_IMAGE =
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200";

export const getImageUrl = (hinhAnh, fallback = DEFAULT_ROOM_IMAGE) => {
  if (!hinhAnh) return fallback;
  if (hinhAnh.startsWith("http")) return hinhAnh;
  const base = import.meta.env.VITE_ASSET_URL || "";
  return `${base}${hinhAnh.startsWith("/") ? "" : "/"}${hinhAnh}`;
};

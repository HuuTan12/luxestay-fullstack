const STORAGE_KEY = "luxestay_wishlist";
const EVENT_NAME = "luxestay:wishlist-changed";

export function getWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isRoomInWishlist(roomId) {
  return getWishlist().some((item) => item.id === roomId);
}

export function toggleWishlistRoom(room) {
  const list = getWishlist();
  const exists = list.some((item) => item.id === room.id);

  const next = exists
    ? list.filter((item) => item.id !== room.id)
    : [
        {
          id: room.id,
          tenPhong: room.tenPhong,
          giaTien: room.giaTien,
          hinhAnh: room.hinhAnh,
          viTri: room.viTri || null,
        },
        ...list,
      ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  return { added: !exists, list: next };
}

export function removeWishlistRoom(roomId) {
  const next = getWishlist().filter((item) => item.id !== roomId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  return next;
}

export function subscribeWishlist(callback) {
  const handler = () => callback(getWishlist());
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}

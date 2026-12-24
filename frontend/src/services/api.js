import axios from "axios";

const BASE_URL = (import.meta.env.VITE_API_URL || "/api")
  .trim()
  .replace(/\/+$/, "");

const api = axios.create({
  // Dùng Vite Proxy (/api -> http://localhost:3069) để mở trên điện thoại/Tunnel không bị lỗi CORS hay localhost
  baseURL: BASE_URL,
  withCredentials: true, // Gửi kèm HttpOnly Cookie tới Backend
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 65000,
});

// Biến cờ & hàng đợi chống gọi trùng /refresh-token khi nhiều API cùng báo 401 một lúc
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, newAccessToken = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(newAccessToken);
  });
  failedQueue = [];
};

// 1. Request Interceptor: Tự động gắn Access Token vào mọi request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 2. Response Interceptor: Tự động làm mới Token khi gặp 401 (Silent Refresh + Queue)
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const skipRefresh = [
      "/auth/login",
      "/auth/signin",
      "/auth/refresh-token",
    ].some((path) => originalRequest?.url?.includes(path));

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !skipRefresh
    ) {
      const hasSession =
        Boolean(localStorage.getItem("user")) ||
        Boolean(localStorage.getItem("accessToken"));
      if (!hasSession) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Trình duyệt tự đính kèm HttpOnly refreshToken Cookie nhờ withCredentials: true
        const fallbackRefresh = localStorage.getItem("refreshToken");
        const res = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          fallbackRefresh ? { refreshToken: fallbackRefresh } : {},
          { withCredentials: true },
        );

        const { accessToken } = res.data?.content || {};
        if (!accessToken) {
          throw new Error("Không nhận được accessToken mới");
        }

        localStorage.setItem("accessToken", accessToken);
        localStorage.removeItem("refreshToken");

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
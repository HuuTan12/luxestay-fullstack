import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// 1. Nhúng CSS của Bootstrap 5
import "bootstrap/dist/css/bootstrap.min.css";

// 2. Nhúng bộ icon của Bootstrap
import "bootstrap-icons/font/bootstrap-icons.css";

// 3. Stylesheet chính của LuxeStay (UI tương tác dùng react-bootstrap)
import "./index.css";

// 5. Component gốc của ứng dụng
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

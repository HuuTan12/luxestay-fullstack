import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("react-bootstrap") || id.includes("bootstrap") || id.includes("@restart")) {
              return "vendor-ui";
            }
            if (id.includes("react-dom") || id.includes("react-router") || id.includes("redux") || id.includes("@reduxjs")) {
              return "vendor-core";
            }
            return "vendor-misc";
          }
        },
      },
    },
  },
  server: {
    host: true,
    allowedHosts: true,
    proxy: {
      "/api": {
        target: "http://localhost:3069",
        changeOrigin: true,
      },
      "/public": {
        target: "http://localhost:3069",
        changeOrigin: true,
      },
    },
  },
});

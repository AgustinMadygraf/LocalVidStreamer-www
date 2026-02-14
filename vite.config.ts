import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

const DEV_BACKEND_URL = process.env.VITE_DEV_BACKEND_URL ?? "http://127.0.0.1:5000";

export default defineConfig({
  root: fileURLToPath(new URL("./", import.meta.url)),
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      },
      "/videos": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      },
      "/subtitles": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      },
      "/search": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      },
      "/stream": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      },
      "/video": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      },
      "/thumbnail": {
        target: DEV_BACKEND_URL,
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: fileURLToPath(new URL("../static/app", import.meta.url)),
    emptyOutDir: true,
    sourcemap: true
  }
});

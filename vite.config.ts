import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

const DEFAULT_DEV_BACKEND_URL = "http://192.168.0.118:5000";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const devBackendUrl = readNonEmptyString(
    env.VITE_DEV_BACKEND_URL,
    DEFAULT_DEV_BACKEND_URL
  );

  return {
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
          target: devBackendUrl,
          changeOrigin: true
        },
        "/videos": {
          target: devBackendUrl,
          changeOrigin: true
        },
        "/subtitles": {
          target: devBackendUrl,
          changeOrigin: true
        },
        "/search": {
          target: devBackendUrl,
          changeOrigin: true
        },
        "/stream": {
          target: devBackendUrl,
          changeOrigin: true
        },
        "/video": {
          target: devBackendUrl,
          changeOrigin: true
        },
        "/thumbnail": {
          target: devBackendUrl,
          changeOrigin: true
        }
      }
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
      sourcemap: true
    }
  };
});

function readNonEmptyString(value: string | undefined, fallback: string): string {
  if (!value) {
    return fallback;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : fallback;
}

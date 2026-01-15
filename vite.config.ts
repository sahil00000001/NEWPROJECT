/// <reference types="vitest" />
/// <reference types="vite/client" />

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import pluginChecker from "vite-plugin-checker";
import fs from "fs";

// Check if HTTPS should be enabled
const useHttps = process.env.HTTPS === "true";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    pluginChecker({ typescript: true }),
    {
      name: "fix-mime-types",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const jsExtensions = [".js", ".mjs"];
          if (req.url && jsExtensions.some((ext) => req.url!.endsWith(ext))) {
            res.setHeader("Content-Type", "text/javascript");
          }
          next();
        });
      },
    },
  ],
  test: {
    globals: true,
    environment: "jsdom",
    css: true,
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/__tests__/**/*.{test.tsx,test.ts}"],
  },
  server: {
    middlewareMode: false,
    port: useHttps ? 3001 : 3000,
    https: useHttps
      ? {
          key: fs.readFileSync("./localhost-key.pem"),
          cert: fs.readFileSync("./localhost.pem"),
        }
      : undefined,
    //host: "localhost"
    host: "0.0.0.0",
  },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name].[hash].js",
        chunkFileNames: "assets/[name].[hash].js",
        assetFileNames: "assets/[name].[hash].[ext]",
      },
    },
  },
});

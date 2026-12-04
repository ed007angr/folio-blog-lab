import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

const apiProxy = {
  "/api": {
    target: "http://localhost:4000",
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
});

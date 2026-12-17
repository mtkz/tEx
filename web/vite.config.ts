import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    proxy: {
      "/api/v1/auth": "http://127.0.0.1:8081",
      "/api/v1/users": "http://127.0.0.1:8082",
      "/api/v1/wallet": "http://127.0.0.1:8083",
      "/api/v1": "http://127.0.0.1:8084",
      "/ws/account": {
        target: "ws://127.0.0.1:8084",
        ws: true,
      },
    },
  },
});

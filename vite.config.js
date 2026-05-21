// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     host: true,        // allows LAN / IP access
//     port: 3000,        // 👈 change from 5173 to whatever you want
//     strictPort: true,  // fail if port is busy
//   },
// })

/* global process */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react()],
    server: {
      host: true,
      port: Number(env.VITE_PORT) || 4200,
      strictPort: true,
    },
  };
});

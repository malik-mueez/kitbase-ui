import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Playground app
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: "playground-dist" },
});

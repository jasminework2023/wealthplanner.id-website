import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/kalkulator/",
  build: { outDir: "../kalkulator", emptyOutDir: true },
});

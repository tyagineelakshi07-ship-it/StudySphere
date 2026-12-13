import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "base" must match the GitHub repository name so the deployed site finds its files.
export default defineConfig({
  plugins: [react()],
  base: "/StudySphere/",
});

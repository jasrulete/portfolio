import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The footer's title block shows when the site was last built ("Revised").
  // CI builds on every push to main, so this is the deploy date.
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString()) },
  // Tailwind 4 runs through its own Vite plugin, so PostCSS has nothing to do.
  // An empty inline config also stops Vite from picking up a stray
  // postcss.config.* in a parent folder.
  css: { postcss: {} },
  assetsInclude: ["**/*.png", "**/*.jpg", "**/*.jpeg"],
  base: "/portfolio/",
});

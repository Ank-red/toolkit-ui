import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { beerCssFontSanitizerPlugin } from "./src/core/vitePlugin.ts";

export default defineConfig({
  root: "playground",
  plugins: [beerCssFontSanitizerPlugin(), svelte()],
  css: {
    transformer: "lightningcss",
  },
  build: {
    outDir: "../dist-playground",
    emptyOutDir: true,
  },
});

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { beerCssFontSanitizerPlugin } from "./src/vite.ts";

export default defineConfig({
  plugins: [beerCssFontSanitizerPlugin(), svelte()],
  css: {
    transformer: "lightningcss",
  },
  build: {
    outDir: "dist-playground",
    emptyOutDir: true,
  },
});

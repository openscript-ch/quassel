import { resolve } from "node:path";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, "src/index.ts"),
      formats: ["es"],
      fileName: "index",
    },

    rolldownOptions: {
      watch: {
        exclude: ["dist/**"],
      },
    },
  },
  plugins: [dts({ insertTypesEntry: true })],
});

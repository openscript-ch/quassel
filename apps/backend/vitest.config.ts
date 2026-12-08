import { defineConfig } from "vitest/config";
import swc from "unplugin-swc";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    swc.vite({
      module: { type: "nodenext" },
      jsc: {
        parser: {
          syntax: "typescript",
          decorators: true,
        },
        transform: {
          legacyDecorator: true,
          decoratorMetadata: true,
        },
        keepClassNames: true,
      },
    }),
  ],
  test: {
    globals: true,
    root: "./",
    include: ["**/*.spec.ts"],
  },
});

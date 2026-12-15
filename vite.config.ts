import { resolve } from "node:path";
import { mergeConfig } from "vite";
import home from "./sites/home/vite.config";

export default mergeConfig(home, {
  root: resolve(__dirname, "sites/home"),
  build: { outDir: resolve(__dirname, "dist"), emptyOutDir: true },
});

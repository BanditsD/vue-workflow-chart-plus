import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// 仅用于本地开发 / 预览示例（example/App.vue）。
// 插件库本身以源码（SFC）形式发布，不在这里产出 dist。
export default defineConfig({
  base: "./",
  plugins: [vue()],
  build: {
    outDir: "demo-dist",
    emptyOutDir: true,
  },
});

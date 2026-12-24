import { defineConfig } from "@antelopejs/interface-core/config";

export default defineConfig({
  name: "interface-redis-test",
  cacheFolder: ".antelope/cache",
  modules: {
    redis: {
      source: { type: "local", path: "node_modules/@antelopejs/redis" },
      config: { url: "redis://127.0.0.1:6379" },
    },
  },
  test: {
    folder: "dist/tests",
  },
});

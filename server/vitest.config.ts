import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Tests hit a real DB sequentially to avoid SQLite write contention.
    fileParallelism: false,
    environment: "node",
  },
});

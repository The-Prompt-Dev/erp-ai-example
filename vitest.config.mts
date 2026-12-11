import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["server/**/*.test.ts"] },
  // "server-only" is a Next.js build-time guard; stub it for plain Node.
  resolve: { alias: { "server-only": new URL("./server/test-stub.ts", import.meta.url).pathname } },
});

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["server/**/*.test.ts", "agent/**/*.test.ts"] },
  // "server-only" is a Next.js build-time guard; stub it for plain Node.
  // fileURLToPath (not URL.pathname) so the path also works on Windows and with spaces.
  resolve: {
    alias: {
      "server-only": fileURLToPath(new URL("./server/test-stub.ts", import.meta.url)),
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
});

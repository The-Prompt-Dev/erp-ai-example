import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Datos de trazabilidad calculados al compilar (no al arrancar).
// Se inlinean con `env` y se muestran en el pie de la barra lateral.
function git(args: string): string | null {
  try {
    return execSync(`git ${args}`, { cwd: process.cwd(), stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null; // sin git o sin commits: no se inventa un SHA
  }
}

const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as { version: string };
const sha = git("rev-parse --short=7 HEAD");
const status = git("status --porcelain");

const nextConfig: NextConfig = {
  env: {
    APP_VERSION: pkg.version,
    BUILD_DATE: new Date().toISOString(),
    GIT_SHA: sha ? sha.slice(0, 7) : "",
    GIT_DIRTY: status === null ? "" : status.length > 0 ? "1" : "0",
  },
};

export default nextConfig;

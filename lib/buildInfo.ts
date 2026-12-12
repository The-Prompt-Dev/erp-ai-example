// Valores inyectados en next.config.ts al compilar. Nunca se muestra el hash completo.
export const buildInfo = {
  version: process.env.APP_VERSION ?? "0.0.0",
  builtAt: process.env.BUILD_DATE ?? "",
  sha: process.env.GIT_SHA ? process.env.GIT_SHA.slice(0, 7) : null,
  // "1" = hay cambios sin commit, "0" = limpio, "" = no se pudo saber (sin git)
  dirty: process.env.GIT_DIRTY === "1",
  dirtyKnown: process.env.GIT_DIRTY === "0" || process.env.GIT_DIRTY === "1",
};

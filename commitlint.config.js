import { readdirSync } from "node:fs"

/**
 * Each folder in `src/` is a scope, eg. `src/filter/` gives `feat(filter): …`,
 * so a new function brings its scope with it. A commit with no scope stays
 * valid, eg. `docs: …`. A private folder, eg. `src/_utils/`, gives no scope
 */
const FOLDER_SCOPES = readdirSync(new URL("src", import.meta.url), {
  withFileTypes: true,
})
  .filter(entry => entry.isDirectory() && !entry.name.startsWith("_"))
  .map(entry => entry.name)

/** @type {import("@commitlint/types").UserConfig} */
const config = {
  extends: ["@asd14/release-config/commitlint"],
  rules: {
    // The parts outside `src/`
    "scope-enum": [
      2,
      "always",
      [...FOLDER_SCOPES, "types", "ai", "spec", "readme", "examples"],
    ],
  },
}

export default config

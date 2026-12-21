import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import test from "tape"

import { findDeclarations } from "./declarations.js"
import { findExports } from "./exports.js"

/**
 * Write a package with the subpath `number`, and find what it exports.
 *
 * @param {Record<string, string[]>} files The lines of each file in `dist/`,
 *   by file name. `index.number.d.ts` is the subpath
 * @returns {{ functions: string[], types: string[] }} The exported names
 */
const findExportNames = files => {
  const packageDir = mkdtempSync(join(tmpdir(), "asd14-m-exports-"))
  const outputDir = join(packageDir, "dist")

  mkdirSync(outputDir)
  writeFileSync(
    join(packageDir, "package.json"),
    JSON.stringify({
      exports: { "./number": { types: "./dist/index.number.d.ts" } },
    })
  )
  for (const [name, lines] of Object.entries(files)) {
    writeFileSync(join(outputDir, name), `${lines.join("\n")}\n`)
  }

  const { functions, types } = findExports(packageDir, {
    declarations: findDeclarations(outputDir),
  })
  rmSync(packageDir, { recursive: true })

  return {
    functions: functions.map(({ name }) => name),
    types: types.map(({ name }) => name),
  }
}

test("bin/utils/exports :: findExports :: valid", t => {
  const incLines = [
    "type IncFn = (input: number) => number;",
    "declare const inc: IncFn;",
    "export { inc };",
    "export type { IncFn };",
  ]

  t.deepEqual(
    findExportNames({
      "index.number.d.ts": ['export * from "./inc.ts";'],
      "inc.d.ts": incLines,
    }),
    { functions: ["inc"], types: ["IncFn"] },
    "given [a re-export from a .ts path] should [find its function and its type]"
  )

  t.deepEqual(
    findExportNames({
      "index.number.d.ts": ['export * from "./inc.js";'],
      "inc.d.ts": incLines,
    }),
    { functions: ["inc"], types: ["IncFn"] },
    "given [a re-export from a .js path] should [find its function and its type]"
  )

  t.deepEqual(
    findExportNames({
      "index.number.d.ts": [
        "declare const dec: (input: number) => number;",
        "declare const inc: (input: number) => number;",
        "export { dec, inc, };",
      ],
    }).functions,
    ["dec", "inc"],
    "given [an export list with a comma after its last name] should [find the last name]"
  )

  t.end()
})

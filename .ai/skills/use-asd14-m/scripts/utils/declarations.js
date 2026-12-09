import { readdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, resolve } from "node:path"

import {
  distinct,
  filter,
  find,
  flatten,
  isSomething,
  join,
  map,
  mapIndexed,
  pipe,
  read,
  split,
  splitInGroupsWhen,
} from "@asd14/m"

/**
 * @typedef {object} Declaration
 * @property {string} file The .d.ts file that contains it
 * @property {"function" | "type"} kind
 * @property {string} name
 * @property {string} [typeName] The type a function declares by name, eg.
 *   `FilterWithFn`. A function with its type in its declaration has none
 * @property {string} text The declaration, with the JSDoc above it
 */

const DECLARE_LINE = /^declare const (\w+): (?:(\w+);$)?/
const TYPE_LINE = /^(?:export )?type (\w+)[ <=]/

/**
 * tsc writes the last line of a statement in column 0, ending with ";", and
 * indents the lines inside it.
 *
 * @param {string} line
 * @returns {boolean}
 */
const isStatementEnd = line => /^[^ ].*;$/.test(line)

/**
 * @param {string} line
 * @returns {boolean}
 */
const isJsdocLine = line => line.startsWith("/**") || line.startsWith(" *")

/**
 * One chunk per statement, with the JSDoc above it
 *
 * @type {(lines: string[]) => string[][]}
 */
const toChunks = pipe(
  mapIndexed((line, index, lines) => ({
    line,
    isStart: index === 0 || isStatementEnd(lines[index - 1] ?? ""),
  })),
  splitInGroupsWhen(read("isStart")),
  map(map(read("line")))
)

/**
 * @param {string} file
 * @returns {(chunk: string[]) => Declaration | undefined}
 */
const toDeclaration = file => chunk => {
  const head = find(line => !isJsdocLine(line), chunk) ?? ""
  const text = join("\n", chunk)
  const declare = DECLARE_LINE.exec(head)
  if (declare) {
    const [, name = "", typeName] = declare
    return { file, kind: "function", name, typeName, text }
  }

  const type = TYPE_LINE.exec(head)
  if (type) {
    const [, name = ""] = type
    return { file, kind: "type", name, text }
  }

  return undefined
}

/**
 * Parse the text of a .d.ts file that tsc wrote into its function and type
 * declarations.
 *
 * @param {string} text
 * @param {object} options
 * @param {string} options.file The path of the file, copied into each
 *   declaration
 * @returns {Declaration[]}
 *
 * @example
 * toDeclarations(
 *   "type IncFn = (input: number) => number;\ndeclare const inc: IncFn;\n",
 *   { file: "inc.d.ts" }
 * )
 * // => [
 * //   {
 * //     file: "inc.d.ts",
 * //     kind: "type",
 * //     name: "IncFn",
 * //     text: "type IncFn = (input: number) => number;",
 * //   },
 * //   {
 * //     file: "inc.d.ts",
 * //     kind: "function",
 * //     name: "inc",
 * //     typeName: "IncFn",
 * //     text: "declare const inc: IncFn;",
 * //   },
 * // ]
 */
const toDeclarations = (text, { file }) =>
  pipe(
    split("\n"),
    toChunks,
    map(toDeclaration(file)),
    filter(isSomething)
  )(text)

/**
 * Find the function and type declarations of every .d.ts file in a folder and
 * its subfolders.
 *
 * @param {string} dir
 * @returns {Declaration[]}
 */
const findDeclarations = dir =>
  pipe(
    filter((/** @type {string} */ name) => name.endsWith(".d.ts")),
    map(name => resolve(dir, name)),
    map(file => toDeclarations(readFileSync(file, "utf8"), { file })),
    flatten(1)
  )(readdirSync(dir, { encoding: "utf8", recursive: true }))

/**
 * Get the `dist/` folder of the `@asd14/m` a project installs, as Node
 * resolves it from the project's folder.
 *
 * @param {string} dir The project's folder
 * @returns {string}
 * @throws {Error} When the project has no `@asd14/m` installed
 */
const getBuildDir = dir =>
  resolve(
    dirname(
      createRequire(resolve(dir, "package.json")).resolve(
        "@asd14/m/package.json"
      )
    ),
    "dist"
  )

/**
 * Find the names that start with a capital letter in the code of a
 * declaration, not in its JSDoc: the types it names, its own name and its type
 * parameters.
 *
 * @param {string} text A declaration, as in `Declaration.text`
 * @returns {string[]} Each name once, in the order the code first names it
 *
 * @example
 * findTypeNames("type Matcher<T extends PlainObject> = Partial<T>;")
 * // => ["Matcher", "T", "PlainObject", "Partial"]
 */
const findTypeNames = pipe(
  split("\n"),
  filter(line => !isJsdocLine(line)),
  join("\n"),
  code => code.match(/\b[A-Z]\w*/g) ?? [],
  distinct
)

/**
 * Format declarations as one text, with a `// <file>` line above the first
 * declaration of each file.
 *
 * @type {(declarations: Declaration[]) => string}
 */
const formatDeclarations = pipe(
  mapIndexed((declaration, index, declarations) =>
    index > 0 && declarations[index - 1]?.file === declaration.file
      ? declaration.text
      : `// ${declaration.file}\n${declaration.text}`
  ),
  join("\n")
)

export {
  findDeclarations,
  findTypeNames,
  formatDeclarations,
  getBuildDir,
  toDeclarations,
}

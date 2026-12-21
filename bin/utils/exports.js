import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

import { filter, findWith, map } from "@asd14/m/array"
import { join, split } from "@asd14/m/string"
import { isPlainObject } from "@asd14/m/type-guard"

import { findFunctionType } from "./declarations.js"

/** @import { Declaration } from "./declarations.js" */

/**
 * A function or a type that the subpaths of `@asd14/m` export
 *
 * @typedef {object} Export
 * @property {string} name The exported name, eg. `filterWith`
 * @property {string[]} subpaths The subpaths that export it, eg. `["array"]`
 * @property {Declaration} declaration Its declaration, with its JSDoc
 * @property {Declaration} [type] The type a function declares by name, eg.
 *   `FilterWithFn`
 */

/**
 * @typedef {object} ExportedName
 * @property {string} name
 * @property {string} file The .d.ts file that declares it
 */

const RE_EXPORT_LINE = /^export (?:type )?\* from "(.+)";$/
// tsc keeps the comma after the last name of a list, eg. `{ dec, inc, }`
const NAMED_RE_EXPORT_LINE = /^export (?:type )?\{ (.+?),? \} from "(.+)";$/
const EXPORT_LINE = /^export (?:type )?\{ (.+?),? \};$/
const EXPORT_TYPE_LINE = /^export type (\w+)[ <=]/

/**
 * Get the names of an export list, without the aliases.
 *
 * @param {string} list
 * @returns {string[]}
 *
 * @example
 * toNames("filter, last as tail")
 * // => ["filter"]
 */
const toNames = list =>
  filter(name => !name.includes(" as "), split(", ", list))

/**
 * Find the names a .d.ts file exports, and the names of each file it
 * re-exports, at any depth, each with the file that declares it. Leaves out
 * the aliases, eg. `last as tail`.
 *
 * @param {string} file
 * @returns {ExportedName[]}
 */
const findExportedNames = file => {
  // tsc copies the extension of an import to the .d.ts file, eg. `./all/all.ts`
  /** @type {(specifier: string) => string} */
  const toFile = specifier =>
    resolve(dirname(file), specifier.replace(/\.[jt]s$/, ".d.ts"))

  return readFileSync(file, "utf8")
    .split("\n")
    .flatMap(line => {
      const [, reExportFrom] = RE_EXPORT_LINE.exec(line) ?? []
      if (reExportFrom !== undefined) {
        return findExportedNames(toFile(reExportFrom))
      }

      const [, reExportNames = "", namesFrom] =
        NAMED_RE_EXPORT_LINE.exec(line) ?? []
      if (namesFrom !== undefined) {
        return map(
          name => ({ name, file: toFile(namesFrom) }),
          toNames(reExportNames)
        )
      }

      const [, ownNames] = EXPORT_LINE.exec(line) ?? []
      if (ownNames !== undefined) {
        return map(name => ({ name, file }), toNames(ownNames))
      }

      const [, ownType] = EXPORT_TYPE_LINE.exec(line) ?? []
      return ownType === undefined ? [] : [{ name: ownType, file }]
    })
}

/**
 * Find the subpaths of a package and the .d.ts file of each, from the `types`
 * condition of its `exports`. Leaves out the root, `.`.
 *
 * @param {string} packageDir
 * @returns {{ subpath: string, file: string }[]}
 */
const findSubpaths = packageDir => {
  /** @type {unknown} */
  const packageJson = JSON.parse(
    readFileSync(resolve(packageDir, "package.json"), "utf8")
  )
  if (!isPlainObject(packageJson) || !isPlainObject(packageJson["exports"])) {
    return []
  }

  return Object.entries(packageJson["exports"]).flatMap(([key, conditions]) =>
    key !== "." &&
    isPlainObject(conditions) &&
    typeof conditions["types"] === "string"
      ? [
          {
            subpath: key.slice(2),
            file: resolve(packageDir, conditions["types"]),
          },
        ]
      : []
  )
}

/**
 * Find each function and type that the subpaths of `@asd14/m` export, with
 * the subpaths that export it and its declaration. The type of a function,
 * eg. `FilterWithFn`, is both in `types` and in the `type` of the
 * function's `Export`.
 *
 * @param {string} packageDir The folder of `@asd14/m`, with its
 *   `package.json`
 * @param {object} options
 * @param {Declaration[]} options.declarations The declarations of `dist/`, as
 *   `findDeclarations` returns them
 * @returns {{ functions: Export[], types: Export[] }} Each sorted by name
 */
const findExports = (packageDir, { declarations }) => {
  /** @type {Map<string, ExportedName & { subpaths: string[] }>} */
  const namesByKey = new Map()
  for (const { subpath, file } of findSubpaths(packageDir)) {
    for (const item of findExportedNames(file)) {
      const key = `${item.file}#${item.name}`
      const subpaths = [...(namesByKey.get(key)?.subpaths ?? []), subpath]
      namesByKey.set(key, { ...item, subpaths })
    }
  }

  /** @type {Export[]} */
  const exported = [...namesByKey.values()]
    .flatMap(({ name, file, subpaths }) => {
      const declaration = findWith({ name, file }, declarations)
      if (declaration === undefined) return []

      return [
        {
          name,
          subpaths,
          declaration,
          type: findFunctionType(declaration, declarations),
        },
      ]
    })
    .toSorted((a, b) => a.name.localeCompare(b.name))

  return {
    functions: exported.filter(item => item.declaration.kind === "function"),
    types: exported.filter(item => item.declaration.kind === "type"),
  }
}

/**
 * Format a function as front matter, then its type and its declaration.
 *
 * @param {Export} fn A function, as `findExports` returns it
 * @param {object} [options]
 * @param {number} [options.probability] The probability that the function
 *   does a job, as `asd14-m find` asks
 * @returns {string}
 *
 * @example
 * formatFunction(takeExport, { probability: 0.91 })
 * // => ---
 * //    function: take
 * //    probability: 0.91
 * //    imports_from:
 * //      - "@asd14/m/array"
 * //      - "@asd14/m/string"
 * //    file: …/dist/src/take/take.d.ts
 * //    ---
 * //    type TakeFn = …
 * //    declare const take: TakeFn;
 */
const formatFunction = (fn, { probability } = {}) =>
  join("\n", [
    "---",
    `function: ${fn.name}`,
    ...(probability === undefined
      ? []
      : [`probability: ${probability.toFixed(2)}`]),
    "imports_from:",
    ...map(subpath => `  - "@asd14/m/${subpath}"`, fn.subpaths),
    `file: ${fn.declaration.file}`,
    "---",
    ...(fn.type === undefined ? [] : [fn.type.text]),
    fn.declaration.text,
  ])

export { findExports, formatFunction }

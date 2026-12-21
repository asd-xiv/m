// NAME
//   asd14-m type - Print @asd14/m types, and every type under them
//
// SYNOPSIS
//   asd14-m type <name>...
//
// DESCRIPTION
//   Looks up only the types @asd14/m exports.
//
// ARGUMENTS
//   name   Type name, eg. MatcherFor
//
// OPTIONS
//   -h, --help   Print this help
//
// FILES
//   $XDG_STATE_HOME/asd14-m/type.jsonl
//       Each run, see asd14-m logs
//
// EXAMPLE
//   asd14-m type FilterWithFn FilterWithResult
//   # => // …/dist/src/filter/with/filter-with.d.ts
//   # => type FilterWithFn = <T extends PlainObject = never, …>(…) => …;
//   # => // …/dist/types/object.d.ts
//   # => export type PlainObject = Record<string, unknown>;
//   # => // …/dist/types/object.matcher.d.ts
//   # => type MatcherInput = readonly [] | readonly [input: …];
//   # => …
//   # => // …/dist/src/filter/with/filter-with.d.ts
//   # => type FilterWithResult<T, M, Input> = …
//   # stderr: asd14-m type: Cannot find type FilterWithResult
//   # exits 4
//
// EXIT CODES
//   0   Printed every type
//   2   Invalid usage
//   4   A name is not a type that @asd14/m exports
//
// SEE ALSO
//   asd14-m fn, asd14-m list

import {
  distinct,
  filter,
  filterWith,
  findWith,
  flatten,
  map,
} from "@asd14/m/array"
import { pipe } from "@asd14/m/function"
import { isSomething } from "@asd14/m/type-guard"

import {
  findDeclarations,
  findTypeNames,
  formatDeclarations,
} from "../utils/declarations.js"
import { findExports } from "../utils/exports.js"
import { runLookup } from "../utils/run-lookup.js"

/** @import { CommandResult } from "../utils/command.js" */
/** @import { Declaration } from "../utils/declarations.js" */

/**
 * Find a type, then the types it names, down the tree, each once. Each level
 * keeps the order its parent names them in.
 *
 * @param {string} name
 * @param {Declaration[]} declarations
 * @returns {Declaration[]}
 */
const findTypeTree = (name, declarations) => {
  const types = filterWith({ kind: "type" }, declarations)
  let found = filterWith({ name }, types)
  let level = found

  while (level.length !== 0) {
    /** @type {(parents: Declaration[]) => Declaration[]} */
    const findChildren = pipe(
      map(type => findTypeNames(type.text)),
      flatten(1),
      distinct,
      map(typeName => findWith({ name: typeName }, types)),
      filter(isSomething),
      filter(type => !found.includes(type))
    )
    level = findChildren(level)
    found = [...found, ...level]
  }

  return found
}

/**
 * Run `asd14-m type` on its command-line params.
 *
 * @param {string[]} params The params after `type`, eg. `["MatcherFor"]`
 * @param {object} options
 * @param {string} options.packageDir The folder of `@asd14/m`
 * @param {string} options.buildDir The `dist/` folder of `@asd14/m`
 * @returns {CommandResult}
 */
const runType = (params, { packageDir, buildDir }) => {
  const declarations = findDeclarations(buildDir)
  const { types } = findExports(packageDir, { declarations })
  const exportedNames = new Set(map(type => type.name, types))

  return runLookup(params, {
    command: "asd14-m type",
    noun: "type",
    scriptFile: import.meta.filename,
    findOutput: name =>
      exportedNames.has(name)
        ? formatDeclarations(findTypeTree(name, declarations))
        : undefined,
  })
}

export { runType }

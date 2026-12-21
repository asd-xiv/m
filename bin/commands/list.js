// NAME
//   asd14-m list - Print the functions or the types of @asd14/m
//
// SYNOPSIS
//   asd14-m list [fn|type]
//
// DESCRIPTION
//   Prints the functions, then the types, each with the subpaths that export
//   it.
//
//   Leaves out the type of a function, eg. FilterWithFn: asd14-m fn prints
//   it.
//
// ARGUMENTS
//   fn     Print only the functions
//   type   Print only the types
//
// OPTIONS
//   -h, --help   Print this help
//
// FILES
//   $XDG_STATE_HOME/asd14-m/list.jsonl
//       Each run, see asd14-m logs
//
// EXAMPLE
//   asd14-m list fn
//   # => all       array          Test if all elements of an array satisfy …
//   # => allWith   array          Test if all objects of an array satisfy a …
//   # => …
//   # => take      array,string   Take items from the start of a string or …
//
// EXIT CODES
//   0   Printed the list
//   2   Invalid usage
//
// SEE ALSO
//   asd14-m fn, asd14-m type, asd14-m find

import { parseArgs } from "node:util"

import { map } from "@asd14/m/array"
import { join } from "@asd14/m/string"

import { toFailure, toHelp } from "../utils/command.js"
import {
  findDeclarations,
  toFirstSentence,
  toJsdoc,
} from "../utils/declarations.js"
import { findExports } from "../utils/exports.js"

/** @import { CommandResult } from "../utils/command.js" */
/** @import { Export } from "../utils/exports.js" */

/**
 * Format exports as aligned lines: the name, the subpaths, then the first
 * sentence of the JSDoc.
 *
 * @param {Export[]} listed
 * @returns {string}
 */
const formatList = listed => {
  const nameWidth = Math.max(...map(item => item.name.length, listed))
  const subpathsWidth = Math.max(
    ...map(item => join(",", item.subpaths).length, listed)
  )

  return join(
    "",
    map(
      item =>
        `${`${item.name.padEnd(nameWidth)}  ${join(",", item.subpaths).padEnd(subpathsWidth)}  ${toFirstSentence(toJsdoc(item.declaration.text))}`.trimEnd()}\n`,
      listed
    )
  )
}

/**
 * Run `asd14-m list` on its command-line params.
 *
 * @param {string[]} params The params after `list`, eg. `["fn"]`
 * @param {object} options
 * @param {string} options.packageDir The folder of `@asd14/m`
 * @param {string} options.buildDir The `dist/` folder of `@asd14/m`
 * @returns {CommandResult}
 */
const runList = (params, { packageDir, buildDir }) => {
  let parsed
  try {
    parsed = parseArgs({
      args: params,
      allowPositionals: true,
      options: { help: { type: "boolean", short: "h" } },
    })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return toFailure("asd14-m list", 2, error.message)
  }

  if (parsed.values.help) return toHelp(import.meta.filename)

  const [kind, ...extra] = parsed.positionals

  if (
    extra.length !== 0 ||
    (kind !== undefined && kind !== "fn" && kind !== "type")
  ) {
    return toFailure(
      "asd14-m list",
      2,
      `Expected fn or type, got ${join(" ", parsed.positionals)}`
    )
  }

  const { functions, types } = findExports(packageDir, {
    declarations: findDeclarations(buildDir),
  })
  const functionTypeNames = new Set(
    map(fn => fn.declaration.typeName, functions)
  )
  const listedTypes = types.filter(type => !functionTypeNames.has(type.name))
  const listed =
    kind === "fn"
      ? functions
      : kind === "type"
        ? listedTypes
        : [...functions, ...listedTypes]

  return { stdout: formatList(listed), stderr: "", exitCode: 0 }
}

export { runList }

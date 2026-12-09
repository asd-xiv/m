#!/usr/bin/env node

// NAME
//   get-type-info - Print @asd14/m types, and every type under them
//
// SYNOPSIS
//   get-type-info <name>...
//
// DESCRIPTION
//   Prints, for each type, its JSDoc and its definition, then those of each
//   @asd14/m type it names, and of each type those name, each type once. A
//   "// <file>" line names the .d.ts file of each. Reads the @asd14/m that
//   Node resolves from the current folder.
//
//   Finds the private types of a file too, eg. FilterWithResult. Skips the
//   names that are not @asd14/m types: type parameters, eg. T, and
//   TypeScript's own types, eg. Exclude or NoInfer.
//
// ARGUMENTS
//   name   Type name, eg. MatcherFor, repeatable
//
// OPTIONS
//   -h, --help   Print this help
//
// EXAMPLE
//   get-type-info MatcherFor PlainObject
//
// EXIT CODES
//   0   Printed every type
//   2   Invalid usage
//   3   No @asd14/m installed
//   4   A name is not an @asd14/m type. The others print
//
// SEE ALSO
//   get-fn-info

import {
  distinct,
  filter,
  filterWith,
  findWith,
  flatten,
  isSomething,
  map,
  pipe,
} from "@asd14/m"

import { findTypeNames } from "./utils/declarations.js"
import { runLookup } from "./utils/run-lookup.js"

/** @import { Declaration } from "./utils/declarations.js" */

/**
 * The type, then the types it names, then the types those name, each once.
 * Each level keeps the order its parent level names them in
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

const lookup = runLookup(process.argv.slice(2), {
  command: "get-type-info",
  noun: "type",
  scriptFile: import.meta.filename,
  cwd: process.cwd(),
  findMatches: findTypeTree,
})

process.stderr.write(lookup.stderr)
process.stdout.write(lookup.stdout)
process.exitCode = lookup.exitCode

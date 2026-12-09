#!/usr/bin/env node

// NAME
//   get-fn-info - Print the type and the JSDoc of @asd14/m functions
//
// SYNOPSIS
//   get-fn-info <name>...
//
// DESCRIPTION
//   Prints, for each function, the path of its .d.ts file, the type it
//   declares, its JSDoc and its declaration. Reads the @asd14/m that Node
//   resolves from the current folder.
//
//   Prints the type that types the function, not the types it names, eg.
//   FilterWithFn, not MatcherFor. get-type-info prints those, and every type
//   under them.
//
// ARGUMENTS
//   name   Function name, eg. filterWith, repeatable
//
// OPTIONS
//   -h, --help   Print this help
//
// EXAMPLE
//   get-fn-info filterWith pipe
//
// EXIT CODES
//   0   Printed every function
//   2   Invalid usage
//   3   No @asd14/m installed
//   4   A name is not an @asd14/m function. The others print
//
// SEE ALSO
//   get-type-info

import { filter, findWith, isSomething } from "@asd14/m"

import { runLookup } from "./utils/run-lookup.js"

/** @import { Declaration } from "./utils/declarations.js" */

/**
 * The function's type, when it declares one by name, then the function
 *
 * @param {string} name
 * @param {Declaration[]} declarations
 * @returns {Declaration[]}
 */
const findFunctionDeclarations = (name, declarations) => {
  const declaration = findWith({ kind: "function", name }, declarations)
  if (declaration === undefined) return []

  const type =
    declaration.typeName === undefined
      ? undefined
      : findWith({ kind: "type", name: declaration.typeName }, declarations)

  return filter(isSomething, [type, declaration])
}

const lookup = runLookup(process.argv.slice(2), {
  command: "get-fn-info",
  noun: "function",
  scriptFile: import.meta.filename,
  cwd: process.cwd(),
  findMatches: findFunctionDeclarations,
})

process.stderr.write(lookup.stderr)
process.stdout.write(lookup.stdout)
process.exitCode = lookup.exitCode

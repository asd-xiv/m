// NAME
//   asd14-m fn - Print the type and the JSDoc of @asd14/m functions
//
// SYNOPSIS
//   asd14-m fn <name>...
//
// DESCRIPTION
//   Looks up only the functions @asd14/m exports. Prints the type of a
//   function, not the types it names: asd14-m type prints those.
//
// ARGUMENTS
//   name   Function name, eg. filterWith
//
// OPTIONS
//   -h, --help   Print this help
//
// FILES
//   $XDG_STATE_HOME/asd14-m/fn.jsonl
//       Each run, see asd14-m logs
//
// EXAMPLE
//   asd14-m fn take uniq
//   # => ---
//   # => function: take
//   # => imports_from:
//   # =>   - "@asd14/m/array"
//   # =>   - "@asd14/m/string"
//   # => file: …/dist/src/take/take.d.ts
//   # => ---
//   # => type TakeFn = {
//   # =>     <S extends Sequence>(count: number, input: S): Cut<S>;
//   # =>     (count: number): <S extends Sequence>(input: S) => Cut<S>;
//   # => };
//   # => /**
//   # =>  * Take items from the start of a string or an array.
//   # =>  …
//   # =>  */
//   # => declare const take: TakeFn;
//   # stderr: asd14-m fn: Cannot find function uniq
//   # exits 4
//
// EXIT CODES
//   0   Printed every function
//   2   Invalid usage
//   4   A name is not a function that @asd14/m exports
//
// SEE ALSO
//   asd14-m type, asd14-m find

import { findWith } from "@asd14/m/array"

import { findDeclarations } from "../utils/declarations.js"
import { findExports, formatFunction } from "../utils/exports.js"
import { runLookup } from "../utils/run-lookup.js"

/** @import { CommandResult } from "../utils/command.js" */

/**
 * Run `asd14-m fn` on its command-line params.
 *
 * @param {string[]} params The params after `fn`, eg. `["filterWith"]`
 * @param {object} options
 * @param {string} options.packageDir The folder of `@asd14/m`
 * @param {string} options.buildDir The `dist/` folder of `@asd14/m`
 * @returns {CommandResult}
 */
const runFn = (params, { packageDir, buildDir }) => {
  const { functions } = findExports(packageDir, {
    declarations: findDeclarations(buildDir),
  })

  return runLookup(params, {
    command: "asd14-m fn",
    noun: "function",
    scriptFile: import.meta.filename,
    findOutput: name => {
      const fn = findWith({ name }, functions)
      return fn === undefined ? undefined : formatFunction(fn)
    },
  })
}

export { runFn }

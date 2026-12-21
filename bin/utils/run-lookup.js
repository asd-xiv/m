import { parseArgs } from "node:util"

import { map, partitionWith } from "@asd14/m/array"
import { join } from "@asd14/m/string"
import { isNothing } from "@asd14/m/type-guard"

import { toFailure, toHelp, toUsageFailure } from "./command.js"

/** @import { CommandResult } from "./command.js" */

/**
 * Run a lookup command on its command-line params: find the declarations of
 * each `@asd14/m` name, and return what the command prints and its exit code.
 *
 * Returns the declarations of every name it finds as stdout, and names the
 * rest in stderr. asd14-m prints both, and logs the names in `found` and
 * `missing`.
 *
 * @param {string[]} params The command-line params, eg. `["filterWith"]`
 * @param {object} options
 * @param {string} options.command The command's name, for its messages
 * @param {string} options.noun What a name names, eg. "function"
 * @param {string} options.scriptFile The command's file, which starts with
 *   its man page
 * @param {(name: string) => string | undefined} options.findOutput The text
 *   to print for a name, `undefined` when `@asd14/m` does not export it
 * @returns {CommandResult}
 */
const runLookup = (params, { command, noun, scriptFile, findOutput }) => {
  let parsed
  try {
    parsed = parseArgs({
      args: params,
      allowPositionals: true,
      options: { help: { type: "boolean", short: "h" } },
    })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return toFailure(command, 2, error.message)
  }

  if (parsed.values.help) return toHelp(scriptFile)

  const names = parsed.positionals
  if (names.length === 0) return toUsageFailure(scriptFile)

  const lookups = map(name => ({ name, output: findOutput(name) }), names)
  const [missing, found] = partitionWith({ output: isNothing }, lookups)
  // partitionWith leaves only the defined outputs in found, which TypeScript
  // cannot follow
  const outputs = /** @type {string[]} */ (map(({ output }) => output, found))

  return {
    stdout: found.length === 0 ? "" : `${join("\n\n", outputs)}\n`,
    language: "ts",
    stderr: join(
      "",
      map(({ name }) => `${command}: Cannot find ${noun} ${name}\n`, missing)
    ),
    exitCode: missing.length === 0 ? 0 : 4,
    log: {
      found: map(({ name }) => name, found),
      missing: map(({ name }) => name, missing),
    },
  }
}

export { runLookup }

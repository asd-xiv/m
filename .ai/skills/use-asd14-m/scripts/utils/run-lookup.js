import { readFileSync } from "node:fs"

import {
  drop,
  findIndex,
  isEmpty,
  join,
  map,
  partitionWith,
  split,
  take,
} from "@asd14/m"

import {
  findDeclarations,
  formatDeclarations,
  getBuildDir,
} from "./declarations.js"

/** @import { Declaration } from "./declarations.js" */

/**
 * @typedef {object} LookupResult
 * @property {string} stdout What the command prints on stdout
 * @property {string} stderr What the command prints on stderr
 * @property {number} exitCode A code of the command's man page
 */

/**
 * The `//` comments at the top of a script, under its shebang and a blank
 * line, without the comment marks
 *
 * @param {string} text The script's code
 * @returns {string}
 */
const formatManPage = text => {
  const lines = drop(2, split("\n", text))
  const comments = take(
    findIndex(line => !line.startsWith("//"), lines),
    lines
  )

  return join(
    "\n",
    map(line => line.replace(/^\/\/ ?/, ""), comments)
  )
}

/**
 * Run a lookup command on its command-line params: find the declarations of
 * each `@asd14/m` name, and return what the command prints and its exit code.
 *
 * Returns the declarations of every name it finds as stdout, and names the
 * rest in stderr. The command's script prints both.
 *
 * @param {string[]} params The command-line params, eg. `["filterWith"]`
 * @param {object} options
 * @param {string} options.command The command's name, for its messages
 * @param {string} options.noun What a name names, eg. "function"
 * @param {string} options.scriptFile The command's file, which starts with
 *   its man page
 * @param {string} options.cwd The folder Node resolves `@asd14/m` from
 * @param {(name: string, declarations: Declaration[]) => Declaration[]} options.findMatches
 *   The declarations to print for a name, none when the name is missing
 * @returns {LookupResult}
 */
const runLookup = (params, { command, noun, scriptFile, cwd, findMatches }) => {
  /**
   * @param {number} exitCode
   * @param {string} message
   * @returns {LookupResult}
   */
  const fail = (exitCode, message) => ({
    stdout: "",
    stderr: `${command}: ${message}\n`,
    exitCode,
  })

  const [first = ""] = params
  const manPage = formatManPage(readFileSync(scriptFile, "utf8"))

  if (params.length === 0) {
    return { stdout: "", stderr: `${manPage}\n`, exitCode: 2 }
  }

  if (first === "-h" || first === "--help") {
    return { stdout: `${manPage}\n`, stderr: "", exitCode: 0 }
  }

  if (first !== "--" && first.startsWith("-")) {
    return fail(2, `Unknown flag: ${first}`)
  }

  const names = first === "--" ? params.slice(1) : params
  if (names.length === 0) {
    return fail(2, `No ${noun} name given`)
  }

  let buildDir
  try {
    buildDir = getBuildDir(cwd)
  } catch (error) {
    const isMissing =
      error instanceof Error &&
      "code" in error &&
      error.code === "MODULE_NOT_FOUND"
    if (!isMissing) throw error
    return fail(3, `No @asd14/m installed in ${cwd}`)
  }

  const declarations = findDeclarations(buildDir)
  const lookups = map(
    name => ({ name, matches: findMatches(name, declarations) }),
    names
  )
  const [missing, found] = partitionWith({ matches: isEmpty }, lookups)

  return {
    stdout:
      found.length === 0
        ? ""
        : `${join(
            "\n\n",
            map(({ matches }) => formatDeclarations(matches), found)
          )}\n`,
    stderr: join(
      "",
      map(({ name }) => `${command}: No ${noun} ${name} in @asd14/m\n`, missing)
    ),
    exitCode: missing.length === 0 ? 0 : 4,
  }
}

export { runLookup }

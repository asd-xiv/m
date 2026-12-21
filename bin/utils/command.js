import { readFileSync } from "node:fs"

import { drop, findIndex, map, take } from "@asd14/m/array"
import { join, split } from "@asd14/m/string"

/**
 * @typedef {object} CommandResult
 * @property {string} stdout What the command prints on stdout
 * @property {string} stderr What the command prints on stderr
 * @property {number} exitCode An exit code that the command's man page lists
 * @property {string} [language] The language of stdout, as bat names it, eg.
 *   `ts`, for `asd14-m` to highlight it
 * @property {Record<string, unknown>} [log] What the run adds to its line in
 *   the log of its command, eg. the names a lookup cannot find
 */

/**
 * @param {string} line
 * @returns {boolean}
 */
const isComment = line => line.startsWith("//")

/**
 * Format the man page of a command's file: its first block of `//` comments.
 *
 * @param {string} text The command's code
 * @returns {string}
 *
 * @example
 * formatManPage("#!/usr/bin/env node\n\n// NAME\n//   fn\n\nimport …")
 * // => "NAME\n  fn"
 */
const formatManPage = text => {
  const lines = split("\n", text)
  const manPage = drop(findIndex(isComment, lines), lines)

  return join(
    "\n",
    map(
      line => line.replace(/^\/\/ ?/, ""),
      take(
        findIndex(line => !isComment(line), manPage),
        manPage
      )
    )
  )
}

/**
 * Build the result of a command that fails.
 *
 * @param {string} command The command's name, eg. "asd14-m fn"
 * @param {number} exitCode
 * @param {string} message
 * @returns {CommandResult}
 *
 * @example
 * toFailure("asd14-m fn", 2, "Missing function name")
 * // => { stdout: "", stderr: "asd14-m fn: Missing function name\n", exitCode: 2 }
 */
const toFailure = (command, exitCode, message) => ({
  stdout: "",
  stderr: `${command}: ${message}\n`,
  exitCode,
})

/**
 * Build the result of `--help`: the man page at the top of a command's file,
 * on stdout.
 *
 * @param {string} scriptFile The command's file
 * @returns {CommandResult}
 */
const toHelp = scriptFile => ({
  stdout: `${formatManPage(readFileSync(scriptFile, "utf8"))}\n`,
  stderr: "",
  exitCode: 0,
})

/**
 * Build the result of a command called without its arguments: the man page at
 * the top of its file, on stderr, with exit code 2.
 *
 * @param {string} scriptFile The command's file
 * @returns {CommandResult}
 */
const toUsageFailure = scriptFile => ({
  stdout: "",
  stderr: `${formatManPage(readFileSync(scriptFile, "utf8"))}\n`,
  exitCode: 2,
})

export { formatManPage, toFailure, toHelp, toUsageFailure }

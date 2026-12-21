#!/usr/bin/env node

// NAME
//   asd14-m - List, look up and find the functions and types of @asd14/m
//
// SYNOPSIS
//   asd14-m list [fn|type]
//   asd14-m fn <name>...
//   asd14-m type <name>...
//   asd14-m find <usecase> [-m <count>] [-p <probability>]
//   asd14-m logs
//   asd14-m <command> --help
//
// DESCRIPTION
//   Reads the .d.ts files of the @asd14/m it ships with. Highlights the output
//   of fn, type and find with bat, when stdout is a terminal and bat is
//   installed.
//
// OPTIONS
//   -h, --help   Print this help
//
// ENVIRONMENT
//   NO_COLOR         Print without bat, when set
//   XDG_STATE_HOME   The parent folder of the logs, ~/.local/state when empty
//
// FILES
//   $XDG_STATE_HOME/asd14-m/<command>.jsonl
//       The log of list, fn, type and find, see asd14-m logs. A failed write
//       prints a warning, and keeps the exit code of the command
//
// EXAMPLE
//   asd14-m find "split an array by a predicate"
//
// EXIT CODES
//   0   The command succeeded
//   2   Invalid usage
//   3   Cannot find the build of @asd14/m
//   Each command lists its other codes
//
// SEE ALSO
//   bat(1)

import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { resolve } from "node:path"

import packageJson from "../package.json" with { type: "json" }
import { runFind } from "./commands/find.js"
import { runFn } from "./commands/fn.js"
import { runList } from "./commands/list.js"
import { runLogs } from "./commands/logs.js"
import { runType } from "./commands/type.js"
import { toFailure, toHelp, toUsageFailure } from "./utils/command.js"
import { appendLog, toLogDir } from "./utils/log.js"

/** @import { CommandResult } from "./utils/command.js" */

const PACKAGE_DIR = resolve(import.meta.dirname, "..")
const BUILD_DIR = resolve(PACKAGE_DIR, "dist")
const LOG_DIR = toLogDir(process.env["XDG_STATE_HOME"])
// The command names its log file, so log only these commands. Any other name
// comes from the command line, and could point anywhere, eg. ../../.bashrc
const LOGGED_COMMANDS = new Set(["list", "fn", "type", "find"])

/**
 * @param {string[]} params The command-line params, eg. `["fn", "pipe"]`
 * @returns {Promise<CommandResult>}
 */
const run = async ([command = "", ...params]) => {
  if (command === "") return toUsageFailure(import.meta.filename)
  if (command === "-h" || command === "--help") {
    return toHelp(import.meta.filename)
  }

  if (command === "logs") return runLogs(params, { logDir: LOG_DIR })

  if (!existsSync(BUILD_DIR)) {
    return toFailure(
      "asd14-m",
      3,
      `Cannot find the build of @asd14/m in ${BUILD_DIR}. Run \`npm run build\``
    )
  }

  if (command === "list") {
    return runList(params, { packageDir: PACKAGE_DIR, buildDir: BUILD_DIR })
  }
  if (command === "fn") {
    return runFn(params, { packageDir: PACKAGE_DIR, buildDir: BUILD_DIR })
  }
  if (command === "type") {
    return runType(params, { packageDir: PACKAGE_DIR, buildDir: BUILD_DIR })
  }
  if (command === "find") {
    return runFind(params, {
      packageDir: PACKAGE_DIR,
      buildDir: BUILD_DIR,
      apiKey: process.env["TYPESAFE_API_KEY"] ?? "",
    })
  }

  return toFailure(
    "asd14-m",
    2,
    `Unknown command: ${command}. Run \`asd14-m --help\``
  )
}

/**
 * Append a run to a log. When the write fails, eg. in a sandbox that cannot
 * write to the state folder, return a warning instead of throwing, so the
 * command keeps its exit code.
 *
 * @param {object} entry The run, as one line of the log
 * @param {object} options
 * @param {string} options.file The log of the command
 * @returns {string} The warning to print, `""` when the write succeeds
 */
const logRun = (entry, { file }) => {
  try {
    appendLog(entry, { file })
    return ""
  } catch (error) {
    if (!(error instanceof Error && "code" in error)) throw error
    return `asd14-m: Cannot append to the log ${file}: ${String(error.code)}. Set XDG_STATE_HOME to a folder you can write to\n`
  }
}

/**
 * Run a command, then append the run to the log of the command, for list, fn,
 * type and find.
 *
 * @param {string[]} argv The command-line params, eg. `["fn", "pipe"]`
 * @returns {Promise<CommandResult>}
 */
const main = async argv => {
  const [command = "", ...params] = argv
  const result = await run(argv)
  if (!LOGGED_COMMANDS.has(command)) return result

  const warning = logRun(
    {
      time: new Date().toISOString(),
      version: packageJson.version,
      command,
      params,
      exitCode: result.exitCode,
      ...result.log,
    },
    { file: resolve(LOG_DIR, `${command}.jsonl`) }
  )
  return { ...result, stderr: `${result.stderr}${warning}` }
}

/**
 * Write the stdout of a command. Highlights it with bat when stdout is a
 * terminal, the command names its language and NO_COLOR is empty. Tries
 * batcat too, the name Debian gives bat, then writes it plain.
 *
 * @param {CommandResult} result
 * @returns {void}
 */
const writeStdout = ({ stdout, language }) => {
  if (
    language !== undefined &&
    stdout !== "" &&
    process.stdout.isTTY &&
    !process.env["NO_COLOR"]
  ) {
    for (const bat of ["bat", "batcat"]) {
      const { error } = spawnSync(
        bat,
        [`--language=${language}`, "--style=plain", "--paging=never"],
        { input: stdout, stdio: ["pipe", "inherit", "inherit"] }
      )
      if (error === undefined) return
      if (!("code" in error && error.code === "ENOENT")) throw error
    }
  }

  process.stdout.write(stdout)
}

const result = await main(process.argv.slice(2))
process.stderr.write(result.stderr)
writeStdout(result)
process.exitCode = result.exitCode

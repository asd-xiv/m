#!/usr/bin/env node

// NAME
//   evals/find.js - Measure how well asd14-m find picks functions, for each
//   content of its questions
//
// SYNOPSIS
//   node evals/find.js <cases.json>
//
// DESCRIPTION
//   Asks Jev about each case of <cases.json>, once for each of its contents.
//   An absent case expects no function, because @asd14/m lacks one for its
//   usecase.
//
// ARGUMENTS
//   cases.json   The model, its price, the minimum probability, the contents
//                and the cases to ask about, eg. evals/find.json:
//
//     {
//       "model": "jev-1.16.0",
//       "usdPerMillionInputTokens": 0.042,
//       "minProbability": 0.7,
//       "contents": ["jsdoc-first-sentence", "jsdoc", "jsdoc+types"],
//       "cases": [
//         {
//           "kind": "clear",
//           "usecase": "Split an array into the items that pass a check …",
//           "expected": ["partition", "partitionWith"]
//         },
//         {
//           "kind": "absent",
//           "usecase": "Parse an ISO 8601 date string into a Date",
//           "expected": []
//         }
//       ]
//     }
//
// ENVIRONMENT
//   TYPESAFE_API_KEY   Your TypeSafe API key, required
//
// FILES
//   evals/runs/find.<time>.jsonl
//       Each request and its reply, one per line
//
// EXAMPLE
//   node evals/find.js evals/find.json
//   # => jev-1.16.0, 118 functions, 2026-12-21T12:55:29.936Z
//   # =>
//   # => | Case  | Content | Tokens | Cost     | Time               | Best expected       | Over 0.7 | Top 3                                     |
//   # => |-------|---------|--------|----------|--------------------|---------------------|----------|-------------------------------------------|
//   # => | noisy | jsdoc   | 52350  | $0.00220 | 410ms (2 requests) | distinctBy 0.97, #1 | 2        | distinctBy 0.97, reduce 0.76, filter 0.30 |
//   # => …
//   # =>
//   # => Requests and replies: …/evals/runs/find.2026-12-21T12-55-29.936Z.jsonl
//
// EXIT CODES
//   0   Asked about every case
//   2   Invalid usage, an invalid <cases.json>, or TYPESAFE_API_KEY is empty

import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { map } from "@asd14/m/array"
import { join } from "@asd14/m/string"
import { isPlainObject } from "@asd14/m/type-guard"

import { toFailure } from "../bin/utils/command.js"
import { findDeclarations } from "../bin/utils/declarations.js"
import { findExports } from "../bin/utils/exports.js"
import { FIND_CONTENTS, toFindRequest } from "../bin/utils/find-request.js"
import { askJev } from "../bin/utils/jev.js"
import { appendLog } from "../bin/utils/log.js"

/** @import { CommandResult } from "../bin/utils/command.js" */
/** @import { FindContent } from "../bin/utils/find-request.js" */

/**
 * @typedef {object} EvalCase
 * @property {string} kind eg. "clear", "noisy", "ambiguous" or "absent"
 * @property {string} usecase
 * @property {string[]} expected The functions that do the job
 */

/**
 * @typedef {object} EvalConfig
 * @property {string} model The Jev model, eg. "jev-1.16.0"
 * @property {number} usdPerMillionInputTokens The price of the model
 * @property {number} minProbability The probability a function must pass, as
 *   `asd14-m find -p`
 * @property {FindContent[]} contents The contents to ask for each case
 * @property {EvalCase[]} cases
 */

const COMMAND = "evals/find.js"
const PACKAGE_DIR = resolve(import.meta.dirname, "..")

/**
 * @param {unknown} value
 * @returns {value is FindContent}
 */
const isFindContent = value => FIND_CONTENTS.some(content => content === value)

/**
 * @param {unknown} value
 * @returns {value is EvalCase}
 */
const isEvalCase = value =>
  isPlainObject(value) &&
  typeof value["kind"] === "string" &&
  typeof value["usecase"] === "string" &&
  Array.isArray(value["expected"]) &&
  value["expected"].every(name => typeof name === "string")

/**
 * @param {unknown} value
 * @returns {value is EvalConfig}
 */
const isEvalConfig = value =>
  isPlainObject(value) &&
  typeof value["model"] === "string" &&
  typeof value["usdPerMillionInputTokens"] === "number" &&
  typeof value["minProbability"] === "number" &&
  Array.isArray(value["contents"]) &&
  value["contents"].every(isFindContent) &&
  Array.isArray(value["cases"]) &&
  value["cases"].every(isEvalCase)

/**
 * Format rows as a Markdown table, each column as wide as its widest cell
 *
 * @param {string[][]} rows The header row first
 * @returns {string}
 */
const formatTable = rows => {
  const widths = map(
    column => Math.max(...map(row => row[column]?.length ?? 0, rows)),
    [...(rows[0] ?? []).keys()]
  )
  /** @type {(row: string[]) => string} */
  const formatRow = row =>
    `| ${join(
      " | ",
      map(
        ([column, cell]) => cell.padEnd(widths[column] ?? 0),
        [...row.entries()]
      )
    )} |`

  return join("\n", [
    formatRow(rows[0] ?? []),
    `|${join(
      "|",
      map(width => "-".repeat(width + 2), widths)
    )}|`,
    ...map(formatRow, rows.slice(1)),
  ])
}

/**
 * Ask Jev about each case of a cases file, once for each of its contents.
 *
 * @param {string[]} params The command-line params, eg. `["evals/find.json"]`
 * @param {object} options
 * @param {string} options.apiKey A TypeSafe API key, `""` when missing
 * @returns {Promise<CommandResult>}
 */
const runEval = async (params, { apiKey }) => {
  const [casesFile, ...extra] = params
  if (casesFile === undefined || extra.length !== 0) {
    return toFailure(COMMAND, 2, "Expected one <cases.json>")
  }

  if (apiKey === "") {
    return toFailure(
      COMMAND,
      2,
      "Set TYPESAFE_API_KEY to your TypeSafe API key"
    )
  }

  /** @type {unknown} */
  const config = JSON.parse(readFileSync(casesFile, "utf8"))
  if (!isEvalConfig(config)) {
    return toFailure(
      COMMAND,
      2,
      `${casesFile} needs model, usdPerMillionInputTokens, minProbability, contents and cases`
    )
  }

  const { functions } = findExports(PACKAGE_DIR, {
    declarations: findDeclarations(resolve(PACKAGE_DIR, "dist")),
  })
  const functionNames = new Set(map(fn => fn.name, functions))
  for (const { expected } of config.cases) {
    for (const name of expected) {
      if (!functionNames.has(name)) {
        return toFailure(COMMAND, 2, `Unknown function in expected: ${name}`)
      }
    }
  }

  const startedAt = new Date().toISOString()
  const runFile = resolve(
    PACKAGE_DIR,
    "evals",
    "runs",
    `find.${startedAt.replaceAll(":", "-")}.jsonl`
  )
  const rows = [
    [
      "Case",
      "Content",
      "Tokens",
      "Cost",
      "Time",
      "Best expected",
      `Over ${config.minProbability}`,
      "Top 3",
    ],
  ]

  for (const { kind, usecase, expected } of config.cases) {
    for (const content of config.contents) {
      const request = toFindRequest(usecase, functions, {
        model: config.model,
        content,
      })
      // Wait for each reply before the next request, so each time measures
      // one request
      const reply = await askJev(request, { apiKey })
      appendLog(
        {
          time: new Date().toISOString(),
          kind,
          usecase,
          content,
          expected,
          request,
          reply,
        },
        { file: runFile }
      )

      const ranked = Object.entries(reply.answers).toSorted(
        ([, a], [, b]) => b - a
      )
      const bestRank = ranked.findIndex(([name]) => expected.includes(name))
      const [bestName, bestProbability = 0] = ranked[bestRank] ?? []
      const usd = (reply.inputTokens * config.usdPerMillionInputTokens) / 1e6
      const requests =
        reply.requestCount > 1 ? ` (${reply.requestCount} requests)` : ""

      rows.push([
        kind,
        content,
        String(reply.inputTokens),
        `$${usd.toFixed(5)}`,
        `${reply.durationMs}ms${requests}`,
        bestName === undefined
          ? "-"
          : `${bestName} ${bestProbability.toFixed(2)}, #${bestRank + 1}`,
        String(
          ranked.filter(
            ([, probability]) => probability > config.minProbability
          ).length
        ),
        join(
          ", ",
          map(
            ([name, probability]) => `${name} ${probability.toFixed(2)}`,
            ranked.slice(0, 3)
          )
        ),
      ])
    }
  }

  return {
    stdout: `${config.model}, ${functions.length} functions, ${startedAt}\n\n${formatTable(rows)}\n\nRequests and replies: ${runFile}\n`,
    stderr: "",
    exitCode: 0,
  }
}

const result = await runEval(process.argv.slice(2), {
  apiKey: process.env["TYPESAFE_API_KEY"] ?? "",
})
process.stderr.write(result.stderr)
process.stdout.write(result.stdout)
process.exitCode = result.exitCode

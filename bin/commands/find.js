// NAME
//   asd14-m find - Find the @asd14/m functions that do a job
//
// SYNOPSIS
//   asd14-m find <usecase> [-m <count>] [-p <probability>]
//
// DESCRIPTION
//   Asks Jev, a TypeSafe model, whether a developer would call each function
//   to do the job <usecase> describes. Prints the functions over
//   <probability>, the most probable first.
//
//   Sends <usecase> and the JSDoc of each function to TypeSafe: describe the
//   job without PII, domain entities or concepts.
//
// ARGUMENTS
//   usecase   The job, in words, eg. "split an array by a predicate"
//
// OPTIONS
//   -m, --max-count <count>          Print at most <count> functions.
//                                    Default 3
//   -p, --min-probability <probability>
//                                    Print only the functions with a
//                                    probability over it, from 0 to 1.
//                                    Default 0.7
//   -h, --help                       Print this help
//
// ENVIRONMENT
//   TYPESAFE_API_KEY   Your TypeSafe API key, required
//
// FILES
//   $XDG_STATE_HOME/asd14-m/find.jsonl
//       Each search, with <usecase> and the probability of each function,
//       see asd14-m logs
//
// EXAMPLES
//   asd14-m find "split an array by a predicate"
//   # => ---
//   # => function: partition
//   # => probability: 0.98
//   # => imports_from:
//   # =>   - "@asd14/m/array"
//   # => file: …/dist/src/partition/partition.d.ts
//   # => ---
//   # => type PartitionFn = {
//   # => …
//
//   asd14-m find "combine two lists"
//   # stderr: asd14-m find: No function is over 0.7. The closest is unite,
//   # stderr:   0.57. Run `asd14-m fn unite` to print it
//   # exits 1
//
// EXIT CODES
//   0   Printed at least one function
//   1   No function is over <probability>
//   2   Invalid usage, or TYPESAFE_API_KEY is empty
//   5   The request to TypeSafe failed
//
// SEE ALSO
//   asd14-m fn, asd14-m list, asd14-m logs

import { parseArgs } from "node:util"

import { filter, map, take } from "@asd14/m/array"
import { join } from "@asd14/m/string"

import { toFailure, toHelp, toUsageFailure } from "../utils/command.js"
import { findDeclarations } from "../utils/declarations.js"
import { findExports, formatFunction } from "../utils/exports.js"
import { toFindRequest } from "../utils/find-request.js"
import { askJev } from "../utils/jev.js"

/** @import { CommandResult } from "../utils/command.js" */

const COMMAND = "asd14-m find"
// Pin the LTS model, so a new jev-latest cannot change the answers
const FIND_MODEL = "jev-1.16.0"

// Send the whole JSDoc of each function, because it raises the probability of
// the right function in the noisy and the ambiguous case below, for 4 times
// the tokens of the first sentence. The types add at most 0.03, for 63% more
// tokens.
//
// Each cell is the best expected function of a case of evals/find.json and
// its probability, or the most probable function for the ambiguous case.
// Each is the mean of 2 runs of node evals/find.js evals/find.json, on
// 2026-12-21, with 118 functions. A probability moved up to 0.13 between the
// runs:
//
// | Content              | Tokens |     Cost | clear          | noisy           | ambiguous   |
// | :------------------- | -----: | -------: | :------------- | :-------------- | :---------- |
// | jsdoc-first-sentence | 12,600 | $0.00053 | partition 0.98 | distinctBy 0.86 | reduce 0.27 |
// | jsdoc                | 52,300 | $0.00220 | partition 0.99 | distinctBy 0.97 | unite 0.57  |
// | jsdoc+types          | 85,200 | $0.00358 | partition 0.99 | distinctBy 0.98 | unite 0.60  |
//
// - For the absent case, no content passes 0.7: pipe 0.09 at most
// - With -p 0.3, jsdoc prints unite and uniteBy for the ambiguous case
// - jsdoc and jsdoc+types also pass reduce for the noisy case, 0.74, which
//   does the job the long way
// - jsdoc-first-sentence also passes partitionWith for the clear case, 0.95,
//   which splits by a matcher
// - jev-1.14.0 ranks the same functions first, by a narrower margin:
//   distinctBy 0.91, and split 0.17 for the absent case
// - A request takes 200 to 560ms. jsdoc and jsdoc+types take 2 requests,
//   sent at once
// - The cost is at the standard price, $0.042 per million input tokens.
//   jev-1.16.0 costs half until 2026-12-31
const FIND_CONTENT = "jsdoc"
const FIND_MAX_COUNT = 3
const FIND_MIN_PROBABILITY = 0.7
// TypeSafe's docs read a probability under 0.3 as no
const FIND_NO_PROBABILITY = 0.3

/**
 * Format the message of a search with no function over the minimum
 * probability.
 *
 * @param {{ name: string, probability: number } | undefined} closest
 * @param {object} options
 * @param {number} options.minProbability
 * @returns {string}
 *
 * @example
 * formatMiss({ name: "unite", probability: 0.57 }, { minProbability: 0.7 })
 * // => "No function is over 0.7. The closest is unite, 0.57. Run `asd14-m fn unite` to print it"
 *
 * formatMiss({ name: "pipe", probability: 0.09 }, { minProbability: 0.7 })
 * // => "No function is over 0.7. The closest is pipe, 0.09, so @asd14/m likely has no function for this usecase"
 */
const formatMiss = (closest, { minProbability }) => {
  const miss = `No function is over ${minProbability}`
  if (closest === undefined) return miss

  const { name, probability } = closest
  return probability < FIND_NO_PROBABILITY
    ? `${miss}. The closest is ${name}, ${probability.toFixed(2)}, so @asd14/m likely has no function for this usecase`
    : `${miss}. The closest is ${name}, ${probability.toFixed(2)}. Run \`asd14-m fn ${name}\` to print it`
}

/**
 * Run `asd14-m find` on its command-line params.
 *
 * @param {string[]} params The params after `find`, eg.
 *   `["split an array by a predicate", "-m", "5"]`
 * @param {object} options
 * @param {string} options.packageDir The folder of `@asd14/m`
 * @param {string} options.buildDir The `dist/` folder of `@asd14/m`
 * @param {string} options.apiKey A TypeSafe API key, `""` when missing
 * @returns {Promise<CommandResult>}
 */
const runFind = async (params, { packageDir, buildDir, apiKey }) => {
  let parsed
  try {
    parsed = parseArgs({
      args: params,
      allowPositionals: true,
      options: {
        "max-count": { type: "string", short: "m" },
        "min-probability": { type: "string", short: "p" },
        "help": { type: "boolean", short: "h" },
      },
    })
  } catch (error) {
    if (!(error instanceof TypeError)) throw error
    return toFailure(COMMAND, 2, error.message)
  }

  const { values, positionals } = parsed
  if (values.help) return toHelp(import.meta.filename)
  if (positionals.length === 0) return toUsageFailure(import.meta.filename)

  const [usecase = "", ...extra] = positionals
  if (extra.length !== 0) {
    return toFailure(
      COMMAND,
      2,
      `Expected one usecase, got ${positionals.length}. Quote the usecase`
    )
  }

  const maxCount = Number(values["max-count"] ?? FIND_MAX_COUNT)
  if (!Number.isInteger(maxCount) || maxCount < 1) {
    return toFailure(
      COMMAND,
      2,
      `Expected --max-count to be an integer over 0, got ${values["max-count"]}`
    )
  }

  const minProbability = Number(
    values["min-probability"] ?? FIND_MIN_PROBABILITY
  )
  if (
    Number.isNaN(minProbability) ||
    minProbability < 0 ||
    minProbability > 1
  ) {
    return toFailure(
      COMMAND,
      2,
      `Expected --min-probability to be from 0 to 1, got ${values["min-probability"]}`
    )
  }

  if (apiKey === "") {
    return toFailure(
      COMMAND,
      2,
      "Set TYPESAFE_API_KEY to your TypeSafe API key"
    )
  }

  const { functions } = findExports(packageDir, {
    declarations: findDeclarations(buildDir),
  })
  const request = toFindRequest(usecase, functions, {
    model: FIND_MODEL,
    content: FIND_CONTENT,
  })

  let reply
  try {
    reply = await askJev(request, { apiKey })
  } catch (error) {
    if (!(error instanceof Error)) throw error
    return toFailure(
      COMMAND,
      5,
      `The request to TypeSafe failed: ${error.message}`
    )
  }

  const ranked = map(
    fn => ({ fn, probability: reply.answers[fn.name] ?? 0 }),
    functions
  ).toSorted((a, b) => b.probability - a.probability)
  const hits = take(
    maxCount,
    filter(({ probability }) => probability > minProbability, ranked)
  )

  const log = {
    model: reply.model,
    content: FIND_CONTENT,
    usecase,
    maxCount,
    minProbability,
    inputTokens: reply.inputTokens,
    durationMs: reply.durationMs,
    hits: map(({ fn }) => fn.name, hits),
    answers: reply.answers,
  }

  if (hits.length === 0) {
    const [closest] = ranked
    return {
      stdout: "",
      stderr: `${COMMAND}: ${formatMiss(
        closest && { name: closest.fn.name, probability: closest.probability },
        { minProbability }
      )}\n`,
      exitCode: 1,
      log,
    }
  }

  return {
    stdout: `${join(
      "\n\n",
      map(({ fn, probability }) => formatFunction(fn, { probability }), hits)
    )}\n`,
    stderr: "",
    exitCode: 0,
    language: "ts",
    log,
  }
}

export { runFind }

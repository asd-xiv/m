import { map } from "@asd14/m/array"
import { sum } from "@asd14/m/number"

/**
 * @typedef {object} JevRequest
 * @property {string} model The Jev model, eg. "jev-1.14.0"
 * @property {Record<string, unknown>} state What every question asks about
 * @property {Record<string, object>} questions Each question, by its name
 */

/**
 * @typedef {object} JevReply
 * @property {string} model The model that answered, eg. "jev-1.14.0"
 * @property {Record<string, number>} answers The probability of a yes, from 0
 *   to 1, by question name
 * @property {number} inputTokens The tokens TypeSafe bills
 * @property {number} requestCount The count of requests sent
 * @property {number} durationMs From the first request to the last reply
 */

/**
 * @typedef {object} JevResponse
 * @property {string} model
 * @property {Record<string, { noul: number }>} answers
 * @property {{ input_tokens: number }} usage
 */

const JEV_URL = "https://api.typesafe.ai/v1/systemone"

// Jev reads at most 64k tokens per request. A token of JSON with code is about
// 3 characters, so 150k characters stay under it
const MAX_REQUEST_CHARS = 150_000

/**
 * @param {unknown} value
 * @returns {value is JevResponse}
 */
const isJevResponse = value =>
  typeof value === "object" &&
  value !== null &&
  "model" in value &&
  typeof value.model === "string" &&
  "answers" in value &&
  typeof value.answers === "object" &&
  value.answers !== null &&
  "usage" in value &&
  typeof value.usage === "object" &&
  value.usage !== null &&
  "input_tokens" in value.usage &&
  typeof value.usage.input_tokens === "number"

/**
 * Split the questions of a request into requests of at most `maxChars` of
 * JSON each.
 *
 * @param {JevRequest} request
 * @param {object} options
 * @param {number} options.maxChars
 * @returns {JevRequest[]}
 */
const splitRequest = (request, { maxChars }) => {
  /** @type {Record<string, object>[]} */
  const batches = []
  /** @type {Record<string, object>} */
  let batch = {}
  let size = 0

  for (const [name, question] of Object.entries(request.questions)) {
    const questionSize = JSON.stringify({ [name]: question }).length
    if (size !== 0 && size + questionSize > maxChars) {
      batches.push(batch)
      batch = {}
      size = 0
    }
    batch[name] = question
    size += questionSize
  }
  batches.push(batch)

  return map(questions => ({ ...request, questions }), batches)
}

/**
 * Send one request to TypeSafe and check its reply.
 *
 * @param {JevRequest} request
 * @param {object} options
 * @param {string} options.apiKey
 * @returns {Promise<JevResponse>}
 * @throws {Error} When TypeSafe answers with an error status, or with a body
 *   that is not a Jev response
 */
const postJev = async (request, { apiKey }) => {
  const response = await fetch(JEV_URL, {
    method: "POST",
    headers: {
      "authorization": `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(60_000),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(
      `TypeSafe answered ${response.status}: ${text.slice(0, 500)}`
    )
  }

  /** @type {unknown} */
  const json = await response.json()
  if (!isJevResponse(json)) {
    throw new Error(
      `TypeSafe answered with an unknown body: ${JSON.stringify(json).slice(0, 500)}`
    )
  }

  return json
}

/**
 * Ask Jev the yes or no questions of a request about its state.
 *
 * Splits a request over 64k tokens into several, and sends them at once. Jev
 * answers each question on its own, so a split changes the tokens TypeSafe
 * bills, not the answers.
 *
 * @param {JevRequest} request
 * @param {object} options
 * @param {string} options.apiKey A TypeSafe API key
 * @returns {Promise<JevReply>}
 * @throws {Error} When a request fails
 */
const askJev = async (request, { apiKey }) => {
  const start = performance.now()
  const responses = await Promise.all(
    map(
      part => postJev(part, { apiKey }),
      splitRequest(request, { maxChars: MAX_REQUEST_CHARS })
    )
  )

  return {
    model: responses[0]?.model ?? request.model,
    answers: Object.fromEntries(
      responses.flatMap(response =>
        map(
          ([name, answer]) => [name, answer.noul],
          Object.entries(response.answers)
        )
      )
    ),
    inputTokens: sum(map(response => response.usage.input_tokens, responses)),
    requestCount: responses.length,
    durationMs: Math.round(performance.now() - start),
  }
}

export { askJev }

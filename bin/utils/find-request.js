import { map } from "@asd14/m/array"

import { toFirstSentence, toJsdoc } from "./declarations.js"

/** @import { Export } from "./exports.js" */
/** @import { JevRequest } from "./jev.js" */

/**
 * What a question tells Jev about its function:
 *
 * - `jsdoc-first-sentence`: the first sentence of its JSDoc
 * - `jsdoc`: its whole JSDoc, with the examples
 * - `jsdoc+types`: its type, its JSDoc and its declaration, as `asd14-m fn`
 *   prints them
 *
 * @typedef {typeof FIND_CONTENTS[number]} FindContent
 */

const FIND_CONTENTS = /** @type {const} */ ([
  "jsdoc-first-sentence",
  "jsdoc",
  "jsdoc+types",
])

/**
 * Get what a question tells Jev about a function, for a content.
 *
 * @param {Export} fn
 * @param {FindContent} content
 * @returns {string}
 */
const toFunctionContent = (fn, content) => {
  if (content === "jsdoc-first-sentence") {
    return toFirstSentence(toJsdoc(fn.declaration.text))
  }
  if (content === "jsdoc") return toJsdoc(fn.declaration.text)

  return fn.type === undefined
    ? fn.declaration.text
    : `${fn.type.text}\n${fn.declaration.text}`
}

/**
 * Build the Jev request of `asd14-m find`: one yes or no question per
 * function, whether a developer would call it to do the job `usecase`
 * describes.
 *
 * Jev does not see a question's name, so the question text names the
 * function. `instructions` contains what the question tells Jev about the
 * function, under the function's name.
 *
 * @param {string} usecase The job, in words, eg. "split an array by a
 *   predicate"
 * @param {Export[]} functions The functions to ask about
 * @param {object} options
 * @param {string} options.model The Jev model, eg. "jev-1.14.0"
 * @param {FindContent} options.content What each question tells Jev about its
 *   function
 * @returns {JevRequest}
 */
const toFindRequest = (usecase, functions, { model, content }) => ({
  model,
  state: { usecase },
  questions: Object.fromEntries(
    map(
      fn => [
        fn.name,
        {
          type: "noul",
          instructions: {
            question: `Would a developer call \`${fn.name}\` to do the job in \`usecase\`?`,
            [fn.name]: toFunctionContent(fn, content),
          },
          criteria: {
            true: `\`${fn.name}\` does the job in \`usecase\``,
            false: `\`${fn.name}\` does a different job, even if it takes the same kind of data`,
          },
        },
      ],
      functions
    )
  ),
})

export { FIND_CONTENTS, toFindRequest }

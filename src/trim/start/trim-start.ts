import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"
import { _getChars, _trim } from "../_utils/trim.js"
import type { TrimFn } from "../_utils/trim.js"

type TrimStartFn = TrimFn

/**
 * Remove whitespace, or the characters of `chars`, from the start of a string.
 *
 * Options:
 *
 * - `chars` is a set, as in Python's `str.lstrip` and lodash's `trimStart`:
 *   `trimStart` removes each of its characters from the start, in any order
 *   - Without `chars`, `trimStart` removes whitespace, as
 *     `String.prototype.trimStart` does
 *   - A character is what a person sees as one, even when it is made of several
 *     code points, so `trimStart` never removes part of one
 *     - `👍🏽` is `👍` (U+1F44D) followed by a skin tone (U+1F3FD). Many fonts
 *       draw only the `👍`
 *     - `👍🏽` is not `👍`, as `é` (U+0065 U+0301) is not `e`
 *   - `\r\n` counts as two characters, as in lodash, so `{ chars: "\r" }`
 *     removes the `\r` of a Windows line ending
 *
 * With one argument, `trimStart` takes a string as the input. It takes a plain
 * object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { chars?: string }, characters to remove
 * @param {string} input - String to trim
 *
 * @returns {string} Trimmed string
 *
 * @example
 * map(trimStart, ["  a  ", "\tb"])
 * // => ["a  ", "b"]
 *
 * trimStart({ chars: "/" }, "/usr/local/")
 * // => "usr/local/"
 *
 * // "👍🏽" is "👍" followed by a skin tone
 * trimStart({ chars: "👍" }, "👍👍🏽 lorem 👍")
 * // => "👍🏽 lorem 👍"
 *
 * trimStart({ chars: "👍👍🏽" }, "👍👍🏽 lorem 👍")
 * // => " lorem 👍"
 *
 * trimStart({ chars: "\r" }, "\r\nlorem")
 * // => "\nlorem"
 *
 * trimStart({ chars: "\r\n" }, "\r\nlorem")
 * // => "lorem"
 *
 * type FindVersion = (input: { version: string }) => string
 *
 * const findVersion: FindVersion = pipe(
 *   read("version"),
 *   trimStart({ chars: "v" })
 * )
 *
 * findVersion({ version: "v1.2.0" })
 * // => "1.2.0"
 *
 * @name trimStart
 * @tag String
 *
 * @see {@link trim} to trim both ends
 * @see {@link trimEnd} to trim only the end
 */
const trimStart = ((...params: unknown[]) => {
  // @signature (input) or (options)
  if (params.length <= 1) {
    const input = params[0]

    if (typeof input === "string") {
      return _trim(input, {
        name: "trimStart",
        chars: undefined,
        sides: "start",
      })
    }

    if (isPlainObject(input)) {
      const chars = _getChars(input, { name: "trimStart" })

      return (nextInput: unknown) =>
        _trim(nextInput, { name: "trimStart", chars, sides: "start" })
    }

    throw new TypeError(
      `@asd14/m/trimStart: expected 'input' to be 'String' or 'Object', got '${type(input)}'`
    )
  }

  // @signature (options, input)
  return _trim(params[1], {
    name: "trimStart",
    chars: _getChars(params[0], { name: "trimStart" }),
    sides: "start",
  })
}) as TrimStartFn

export { trimStart }
export type { TrimStartFn }

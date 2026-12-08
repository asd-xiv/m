import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"
import { _getChars, _trim } from "../_utils/trim.js"
import type { TrimFn } from "../_utils/trim.js"

type TrimEndFn = TrimFn

/**
 * Remove whitespace, or the characters of `chars`, from the end of a string.
 *
 * Options:
 *
 * - `chars` is a set, as in Python's `str.rstrip` and lodash's `trimEnd`:
 *   `trimEnd` removes each of its characters from the end, in any order
 *   - Without `chars`, `trimEnd` removes whitespace, as
 *     `String.prototype.trimEnd` does
 *   - A character is what a person sees as one, even when it is made of several
 *     code points, so `trimEnd` never removes part of one
 *     - `👍🏽` is `👍` (U+1F44D) followed by a skin tone (U+1F3FD). Many fonts
 *       draw only the `👍`
 *     - `👍🏽` is not `👍`, as `é` (U+0065 U+0301) is not `e`
 *   - `\r\n` counts as two characters, as in lodash, so `{ chars: "\n" }`
 *     removes the `\n` of a Windows line ending
 *
 * With one argument, `trimEnd` takes a string as the input. It takes a plain
 * object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { chars?: string }, characters to remove
 * @param {string} input - String to trim
 *
 * @returns {string} Trimmed string
 *
 * @example
 * map(trimEnd, ["  a  ", "b\r\n"])
 * // => ["  a", "b"]
 *
 * trimEnd({ chars: "/" }, "/usr/local/")
 * // => "/usr/local"
 *
 * // "👍🏽" is "👍" followed by a skin tone
 * trimEnd({ chars: "👍" }, "lorem 👍🏽👍")
 * // => "lorem 👍🏽"
 *
 * trimEnd({ chars: "👍👍🏽" }, "lorem 👍🏽👍")
 * // => "lorem "
 *
 * trimEnd({ chars: "\n" }, "lorem\r\n")
 * // => "lorem\r"
 *
 * trimEnd({ chars: "\r\n" }, "lorem\r\n")
 * // => "lorem"
 *
 * type FindUrl = (input: { url: string }) => string
 *
 * const findUrl: FindUrl = pipe(
 *   read("url"),
 *   trimEnd({ chars: "/" })
 * )
 *
 * findUrl({ url: "https://m.dev//" })
 * // => "https://m.dev"
 *
 * @name trimEnd
 * @tag String
 *
 * @see {@link trim} to trim both ends
 * @see {@link trimStart} to trim only the start
 */
const trimEnd = ((...params: unknown[]) => {
  // @signature (input) or (options)
  if (params.length <= 1) {
    const input = params[0]

    if (typeof input === "string") {
      return _trim(input, { name: "trimEnd", chars: undefined, sides: "end" })
    }

    if (isPlainObject(input)) {
      const chars = _getChars(input, { name: "trimEnd" })

      return (nextInput: unknown) =>
        _trim(nextInput, { name: "trimEnd", chars, sides: "end" })
    }

    throw new TypeError(
      `@asd14/m/trimEnd: expected 'input' to be 'String' or 'Object', got '${type(input)}'`
    )
  }

  // @signature (options, input)
  return _trim(params[1], {
    name: "trimEnd",
    chars: _getChars(params[0], { name: "trimEnd" }),
    sides: "end",
  })
}) as TrimEndFn

export { trimEnd }
export type { TrimEndFn }

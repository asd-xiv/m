import { isPlainObject } from "../is/is.js"
import { type } from "../type/type.js"
import { _getChars, _trim } from "./_utils/trim.js"
import type { TrimFn, TrimOptions } from "./_utils/trim.js"

/**
 * Remove whitespace, or the characters of `chars`, from the start and end of a
 * string.
 *
 * Options:
 *
 * - `chars` is a set, as in Python's `str.strip` and lodash's `trim`: `trim`
 *   removes each of its characters from both ends, in any order
 *   - Without `chars`, `trim` removes whitespace, as `String.prototype.trim`
 *     does
 *   - A character is what a person sees as one, even when it is made of several
 *     code points, so `trim` never removes part of one
 *     - `👍🏽` is `👍` (U+1F44D) followed by a skin tone (U+1F3FD). Many fonts
 *       draw only the `👍`
 *     - `👍🏽` is not `👍`, as `é` (U+0065 U+0301) is not `e`
 *   - `\r\n` counts as two characters, as in lodash, so `{ chars: "\n" }`
 *     removes the `\n` of a Windows line ending
 *
 * With one argument, `trim` takes a string as the input. It takes a plain object
 * as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { chars?: string }, characters to remove
 * @param {string} input - String to trim
 *
 * @returns {string} Trimmed string
 *
 * @example
 * trim("\n lorem \t")
 * // => "lorem"
 *
 * map(trim, ["  a  ", " b"])
 * // => ["a", "b"]
 *
 * trim({ chars: "\t" }, "\t lorem \t")
 * // => " lorem "
 *
 * trim({}, " a ")
 * // => "a"
 *
 * // "👍🏽" is "👍" followed by a skin tone
 * trim({ chars: "👍" }, "👍👍🏽 lorem 👍")
 * // => "👍🏽 lorem "
 *
 * trim({ chars: "👍👍🏽" }, "👍👍🏽 lorem 👍")
 * // => " lorem "
 *
 * trim({ chars: "\n" }, "lorem\r\n")
 * // => "lorem\r"
 *
 * trim({ chars: "\r\n" }, "lorem\r\n")
 * // => "lorem"
 *
 * type FindPath = (input: { path: string }) => string
 *
 * const findPath: FindPath = pipe(
 *   read("path"),
 *   trim({ chars: "/" })
 * )
 *
 * findPath({ path: "/usr/local/" })
 * // => "usr/local"
 *
 * @name trim
 * @tag String
 *
 * @see {@link trimStart} to trim only the start
 * @see {@link trimEnd} to trim only the end
 */
const trim = ((...params: unknown[]) => {
  // @signature (input) or (options)
  if (params.length <= 1) {
    const input = params[0]

    if (typeof input === "string") {
      return _trim(input, { name: "trim", chars: undefined, sides: "both" })
    }

    if (isPlainObject(input)) {
      const chars = _getChars(input, { name: "trim" })

      return (nextInput: unknown) =>
        _trim(nextInput, { name: "trim", chars, sides: "both" })
    }

    throw new TypeError(
      `@asd14/m/trim: expected 'input' to be 'String' or 'Object', got '${type(input)}'`
    )
  }

  // @signature (options, input)
  return _trim(params[1], {
    name: "trim",
    chars: _getChars(params[0], { name: "trim" }),
    sides: "both",
  })
}) as TrimFn

export { trim }
export type { TrimFn, TrimOptions }

import { _buildRounding } from "../_utils/build-rounding.js"
import type { RoundFn } from "../_utils/build-rounding.js"

type TruncFn = RoundFn

/**
 * Drop the decimals of a number past `decimals`, toward zero, as with
 * `Math.trunc`.
 *
 * `trunc` shifts the decimal point in the number's text, not by multiplying,
 * so a binary fraction does not round the wrong way. NaN and ±Infinity pass
 * through.
 *
 * With one argument, `trunc` takes a number as the input. It takes a plain
 * object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { decimals?: number }, an integer from 0 up, 0 by default
 * @param {number} input - Number to round
 *
 * @returns {number} The rounded number
 *
 * @throws {TypeError} When `decimals` is not an integer from 0 up, eg. `1.5`:
 * `@asd14/m/trunc: expected 'options.decimals' to be 'NonNegativeInteger', got '1.5'`
 *
 * @example
 * trunc(2.7)
 * // => 2
 *
 * trunc(-2.7)
 * // => -2
 *
 * map(trunc, [1.9, -1.9])
 * // => [1, -1]
 *
 * trunc({ decimals: 2 }, 1.139)
 * // => 1.13
 *
 * type FindDurationMs = (input: { durationMs: number }) => number
 *
 * const findDurationMs: FindDurationMs = pipe(
 *   read("durationMs"),
 *   trunc({ decimals: 2 })
 * )
 *
 * findDurationMs({ durationMs: 842.376 })
 * // => 842.37
 *
 * @name trunc
 * @tag Number
 *
 * @see {@link round} to round to the nearest value
 * @see {@link ceil} to round up
 * @see {@link floor} to round down
 * @see {@link formatDuration} to format milliseconds as text
 */
const trunc: TruncFn = _buildRounding({ name: "trunc", mode: Math.trunc })

export { trunc }
export type { TruncFn }

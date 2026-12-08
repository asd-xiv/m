import { _buildRounding } from "../_utils/build-rounding.js"
import type { RoundFn } from "../_utils/build-rounding.js"

type CeilFn = RoundFn

/**
 * Round a number up, toward +Infinity, to `decimals` decimals, as with
 * `Math.ceil`.
 *
 * `ceil` shifts the decimal point in the number's text, not by multiplying,
 * so a binary fraction does not round the wrong way. NaN and ±Infinity pass
 * through.
 *
 * With one argument, `ceil` takes a number as the input. It takes a plain
 * object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { decimals?: number }, an integer from 0 up, 0 by default
 * @param {number} input - Number to round
 *
 * @returns {number} The rounded number
 *
 * @throws {TypeError} When `decimals` is not an integer from 0 up, eg. `1.5`:
 * `@asd14/m/ceil: expected 'options.decimals' to be 'NonNegativeInteger', got '1.5'`
 *
 * @example
 * ceil(2.1)
 * // => 3
 *
 * ceil(-2.7)
 * // => -2
 *
 * map(ceil, [1.1, 1.9])
 * // => [2, 2]
 *
 * ceil({ decimals: 2 }, 1.001)
 * // => 1.01
 *
 * type FindDurationMs = (input: { durationMs: number }) => number
 *
 * const findDurationMs: FindDurationMs = pipe(
 *   read("durationMs"),
 *   ceil({ decimals: 2 })
 * )
 *
 * findDurationMs({ durationMs: 842.376 })
 * // => 842.38
 *
 * @name ceil
 * @tag Number
 *
 * @see {@link round} to round to the nearest value
 * @see {@link floor} to round down
 * @see {@link trunc} to drop the decimals past `decimals`
 * @see {@link formatDuration} to format milliseconds as text
 */
const ceil: CeilFn = _buildRounding({ name: "ceil", mode: Math.ceil })

export { ceil }
export type { CeilFn }

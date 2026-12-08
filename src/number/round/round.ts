import { _buildRounding } from "../_utils/build-rounding.js"
import type { RoundFn, RoundOptions } from "../_utils/build-rounding.js"

/**
 * Round a number to the nearest value with `decimals` decimals. A half rounds
 * toward +Infinity, as with `Math.round` and lodash's `round`.
 *
 * `round` shifts the decimal point in the number's text, not by multiplying,
 * so `1.005` rounds to `1.01`, where `Math.round(1.005 * 100) / 100` gives `1`.
 * NaN and ±Infinity pass through.
 *
 * With one argument, `round` takes a number as the input. It takes a plain
 * object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { decimals?: number }, an integer from 0 up, 0 by default
 * @param {number} input - Number to round
 *
 * @returns {number} The rounded number
 *
 * @throws {TypeError} When `decimals` is not an integer from 0 up, eg. `1.5`:
 * `@asd14/m/round: expected 'options.decimals' to be 'NonNegativeInteger', got '1.5'`
 *
 * @example
 * round(2.5)
 * // => 3
 *
 * round(-2.5)
 * // => -2
 *
 * map(round, [1.4, 1.6])
 * // => [1, 2]
 *
 * round({ decimals: 2 }, 1.005)
 * // => 1.01
 *
 * type FindDurationMs = (input: { durationMs: number }) => number
 *
 * const findDurationMs: FindDurationMs = pipe(
 *   read("durationMs"),
 *   round({ decimals: 2 })
 * )
 *
 * findDurationMs({ durationMs: 842.376 })
 * // => 842.38
 *
 * @name round
 * @tag Number
 *
 * @see {@link trunc} to drop the decimals past `decimals`
 * @see {@link ceil} to round up
 * @see {@link floor} to round down
 * @see {@link formatDuration} to format milliseconds as text
 */
const round: RoundFn = _buildRounding({ name: "round", mode: Math.round })

export { round }
export type { RoundFn, RoundOptions }

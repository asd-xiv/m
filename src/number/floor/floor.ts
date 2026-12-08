import { _buildRounding } from "../_utils/build-rounding.js"
import type { RoundFn } from "../_utils/build-rounding.js"

type FloorFn = RoundFn

/**
 * Round a number down, toward -Infinity, to `decimals` decimals, as with
 * `Math.floor`.
 *
 * `floor` shifts the decimal point in the number's text, not by multiplying,
 * so a binary fraction does not round the wrong way. NaN and ±Infinity pass
 * through.
 *
 * With one argument, `floor` takes a number as the input. It takes a plain
 * object as the options, and returns a step for `pipe` or `map`.
 *
 * @param {Object} [options] - { decimals?: number }, an integer from 0 up, 0 by default
 * @param {number} input - Number to round
 *
 * @returns {number} The rounded number
 *
 * @throws {TypeError} When `decimals` is not an integer from 0 up, eg. `1.5`:
 * `@asd14/m/floor: expected 'options.decimals' to be 'NonNegativeInteger', got '1.5'`
 *
 * @example
 * floor(2.9)
 * // => 2
 *
 * floor(-2.1)
 * // => -3
 *
 * map(floor, [1.1, 1.9])
 * // => [1, 1]
 *
 * floor({ decimals: 2 }, 1.019)
 * // => 1.01
 *
 * type FindDurationMs = (input: { durationMs: number }) => number
 *
 * const findDurationMs: FindDurationMs = pipe(
 *   read("durationMs"),
 *   floor({ decimals: 2 })
 * )
 *
 * findDurationMs({ durationMs: 842.376 })
 * // => 842.37
 *
 * @name floor
 * @tag Number
 *
 * @see {@link round} to round to the nearest value
 * @see {@link ceil} to round up
 * @see {@link trunc} to drop the decimals past `decimals`
 * @see {@link formatDuration} to format milliseconds as text
 */
const floor: FloorFn = _buildRounding({ name: "floor", mode: Math.floor })

export { floor }
export type { FloorFn }

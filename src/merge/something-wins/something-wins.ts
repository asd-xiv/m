import { isSomething } from "../../is/is.js"
import type { PickStrategy } from "../types/strategy.js"

/**
 * Pick `right`, or `left` when `right` is `null`, `undefined` or `NaN`. A merge
 * strategy for `mergeBy` and `mergeDeepBy`: the patch value wins unless it is
 * one of the three.
 *
 * A JSON patch cannot contain `undefined`. A `null` in it keeps the base value.
 * `""`, `0` and `false` win, as `isSomething` counts them as something.
 *
 * @param {unknown} left - Value from the base
 * @param {unknown} right - Value from the patch
 *
 * @returns {unknown} `right`, or `left` when `right` is nothing
 *
 * @example
 * somethingWins(3000, 8080)
 * // => 8080
 *
 * somethingWins(3000, Number.NaN)
 * // => 3000
 *
 * mergeDeepBy(
 *   somethingWins,
 *   { port: 3000, host: "localhost" },
 *   JSON.parse('{ "port": null, "host": "example.com" }')
 * )
 * // => { port: 3000, host: "example.com" }
 *
 * @name somethingWins
 * @tag Any value
 *
 * @see {@link definedWins} to let `null` and `NaN` win too
 * @see {@link defaultTo} to use a default where a value is `null`, `undefined` or `NaN`, in a pipe
 */
const somethingWins: PickStrategy = (left, right) =>
  isSomething(right) ? right : left

export { somethingWins }

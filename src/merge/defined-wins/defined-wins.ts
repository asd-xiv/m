import type { PickStrategy } from "../types/strategy.js"

/**
 * Pick `right`, or `left` when `right` is `undefined`. A merge strategy for
 * `mergeBy` and `mergeDeepBy`: the patch value wins where it is defined.
 *
 * Only `undefined` counts as missing. `null`, `NaN` and `""` win.
 *
 * @param {unknown} left - Value from the base
 * @param {unknown} right - Value from the patch
 *
 * @returns {unknown} `right`, or `left` when `right` is `undefined`
 *
 * @example
 * definedWins(3000, 8080)
 * // => 8080
 *
 * definedWins(3000, undefined)
 * // => 3000
 *
 * mergeDeepBy(definedWins, { port: 3000, debug: false }, { port: undefined })
 * // => { port: 3000, debug: false }
 *
 * @name definedWins
 * @tag Any value
 *
 * @see {@link rightWins} to take the patch value, `undefined` included
 * @see {@link somethingWins} to keep the base value on `null` and `NaN` too
 * @see {@link defaultTo} to use a default for `null` and `NaN` too, in a pipe
 */
const definedWins: PickStrategy = (left, right) =>
  right === undefined ? left : right

export { definedWins }

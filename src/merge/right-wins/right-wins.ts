import type { ReplaceStrategy } from "../types/strategy.js"

/**
 * Return `right`, `undefined` included. A merge strategy for `mergeBy`, and
 * for a key in the `fields` of `mergeDeepBy`: the patch value always wins, as
 * in an object spread.
 *
 * `mergeDeepBy` types a key with `rightWins` in `fields` as the key's type or
 * `undefined`.
 *
 * @param {unknown} left - Value from the base
 * @param {unknown} right - Value from the patch
 *
 * @returns {unknown} `right`
 *
 * @example
 * rightWins("grid", undefined)
 * // => undefined
 *
 * mergeDeepBy(
 *   { strategy: definedWins, fields: { selectedId: rightWins } },
 *   { selectedId: "grid", mode: "view" },
 *   { selectedId: undefined, mode: undefined }
 * )
 * // => { selectedId: undefined, mode: "view" }
 *
 * @name rightWins
 * @tag Any value
 *
 * @see {@link definedWins} to keep the base value where the patch's value is `undefined`
 */
const rightWins: ReplaceStrategy = (_left, right) => right

export { rightWins }

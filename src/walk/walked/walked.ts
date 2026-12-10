import { _Walked } from "../../_utils/walk.js"

/** A value that `walk` and `walkIndexed` put in place as it is */
type Walked<T> = _Walked<T>

type WalkedFn = <T>(value: T) => Walked<T>

/**
 * Wrap a value so that `walk` and `walkIndexed` put it in place as it is,
 * without calling the step on it or entering it, eg. a marker that a step adds
 * to a value it cuts.
 *
 * The walk takes the value out of the wrapper wherever it meets one: inside
 * what the step returns, as what the step returns, in the input, or as what the
 * `cycle` option puts in place of a cycle. A step that returns `walked(value)`
 * keeps the whole value as it is. The walk puts the value itself in place, not
 * a copy, and does not check it for a cycle.
 *
 * `toJsonValue` is a walk, so a walked value skips `toJsonNode`, eg.
 * `walked(1n)` stays a bigint, and `JSON.stringify` then throws on it.
 *
 * Outside a walk, a walked value is a frozen object of a class m does not
 * export, so `isPlainObject` returns `false` for it.
 *
 * @param {*} value - Any value
 *
 * @returns {Walked} The value, wrapped
 *
 * @example
 * const cut = (value: unknown) => {
 *   if (typeof value === "string") {
 *     return value.slice(0, 3)
 *   }
 *
 *   return Array.isArray(value) && value.length > 2
 *     ? [...value.slice(0, 2), walked(`… ${value.length - 2} more`)]
 *     : value
 * }
 *
 * walk(cut, ["alpha", "beta", "gamma", "delta"])
 * // => ["alp", "bet", "… 2 more"]
 *
 * @name walked
 * @tag Any value
 *
 * @see {@link walk} to call a step on a value and on each value inside it
 * @see {@link walkIndexed} to pass the step the path to each value
 */
const walked: WalkedFn = value => new _Walked(value)

export { walked }
export type { Walked, WalkedFn }

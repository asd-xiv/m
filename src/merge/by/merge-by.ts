import type { PlainObject } from "../../../types/object.js"
import { _setOwn } from "../../_utils/set-own.js"
import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"
import type { IsPickStrategy } from "../types/strategy.js"

type MergeStrategy = (left: unknown, right: unknown) => unknown

// With a PickStrategy, `b` takes only keys of `a`, and the result keeps the
// type of `a`, because the strategy returns `left` or a defined `right`. Any
// other strategy can return anything, so `b` and the result are PlainObject
type MergeByPatch<S, A> =
  IsPickStrategy<S> extends true ? Partial<A> : PlainObject

type MergeByResult<S, A> = IsPickStrategy<S> extends true ? A : PlainObject

type MergeByFn = {
  <S extends MergeStrategy, A extends PlainObject>(
    strategy: S,
    a: A,
    b: MergeByPatch<S, A>
  ): MergeByResult<S, A>
  <S extends MergeStrategy, A extends PlainObject>(
    strategy: S,
    a: A
  ): (b: MergeByPatch<S, A>) => MergeByResult<S, A>
}

const _mergeBy = (
  strategy: MergeStrategy,
  a: PlainObject,
  b: unknown
): PlainObject => {
  if (!isPlainObject(b)) {
    throw new TypeError(
      `@asd14/m/mergeBy: expected 'b' to be 'Object', got '${type(b)}'`
    )
  }

  const result: PlainObject = { ...a }
  const keys = Object.keys(b)

  for (let i = 0, length = keys.length; i < length; i++) {
    const key = keys[i]!
    // Read from the copy: a non-enumerable key of `a` stays out, and a getter
    // of `a` runs once
    const left = Object.hasOwn(result, key) ? result[key] : undefined

    _setOwn(result, key, strategy(left, b[key]))
  }

  return result
}

/**
 * Lay object `b` over object `a`, one level deep, using a strategy function to
 * reconcile the two.
 *
 * For each key of `b`, the strategy picks the value from `(left, right)`:
 * `left` is the value in `a`, or `undefined` when `a` has no such key, and
 * `right` is the value in `b`. Keys only in `a` keep their value.
 *
 * Only own keys count. A key named like a member of `Object.prototype`, eg.
 * `"__proto__"` or `"toString"`, stays an own key of the result.
 *
 * With a strategy of type `PickStrategy`, eg. `definedWins`, `b` takes only
 * keys of `a`, and the result has the type of `a`. With any other strategy,
 * `mergeBy` returns a `PlainObject`.
 *
 * Check an untrusted `b`, eg. a request body, against a schema first. `mergeBy`
 * writes every key and value of `b`, and TypeScript does not check what
 * `JSON.parse` returns.
 *
 * The result shares each value of `a` and `b` with them: an object in the
 * result is the same object as in `a` or `b`, not a copy. Freeze `a` at every
 * depth, so that a write to the result cannot change it.
 *
 * A strategy gets `right` unchecked: an untrusted `b` can have a value of any
 * type there, so check it before you use it. `left` is not a copy: when it is
 * an object, it is the same object `a` has, so never write into it.
 *
 * Input is never mutated - always returns a new object.
 *
 * @param {Function} strategy - `(left, right) => value` for each key of `b`
 * @param {Object} a - Base object
 * @param {Object} [b] - Object merged on top of `a`
 *
 * @returns {Object} New object with the strategy result for each key of `b`
 *
 * @example
 * const higher = (left, right) => Math.max(left ?? right, right)
 *
 * mergeBy(higher, { a: 1 }, { a: 5, b: 3 })
 * // => { a: 5, b: 3 }
 *
 * mergeBy(higher, { a: 1 })({ a: 5, b: 3 })
 * // => { a: 5, b: 3 }
 *
 * // In a pipe - keep the defined value of the incoming settings
 * type Settings = { port?: number; debug?: boolean }
 * type ToMergedSettings = (input: { overrides: Settings }) => Settings
 *
 * const defaults: Settings = { port: 3000, debug: false }
 *
 * const toMergedSettings: ToMergedSettings = pipe(
 *   read("overrides"),
 *   mergeBy(definedWins, defaults)
 * )
 *
 * toMergedSettings({ overrides: { port: undefined, debug: true } })
 * // => { port: 3000, debug: true }
 *
 * @name mergeBy
 * @tag Object
 *
 * @see {@link merge} to merge with the last value winning
 * @see {@link mergeDeepBy} to merge at every depth of plain objects
 * @see {@link definedWins} for the strategy that keeps the value of `a` where the value of `b` is `undefined`
 */
const mergeBy = ((...params: unknown[]) => {
  const strategy = params[0]
  const a = params[1]

  if (typeof strategy !== "function") {
    throw new TypeError(
      `@asd14/m/mergeBy: expected 'strategy' to be 'Function', got '${type(strategy)}'`
    )
  }

  if (!isPlainObject(a)) {
    throw new TypeError(
      `@asd14/m/mergeBy: expected 'a' to be 'Object', got '${type(a)}'`
    )
  }

  // @signature (strategy, a) => (b)
  if (params.length === 2) {
    return (b: unknown) => _mergeBy(strategy as MergeStrategy, a, b)
  }

  // @signature (strategy, a, b)
  return _mergeBy(strategy as MergeStrategy, a, params[2])
}) as MergeByFn

export { mergeBy }
export type { MergeByFn, MergeStrategy }

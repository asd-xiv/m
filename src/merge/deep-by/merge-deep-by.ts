import type { PlainObject } from "../../../types/object.js"
import { _setOwn } from "../../_utils/set-own.js"
import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"
import type {
  IsPickStrategy,
  PickStrategy,
  ReplaceStrategy,
} from "../types/strategy.js"

/**
 * A strategy for one key in `fields`: `left` from the base, `right` from the
 * patch. In the result, the key has its own type or the type the strategy
 * returns.
 */
type FieldStrategy<V> = (left: V, right: V | undefined) => unknown

/**
 * What `fields` takes for a base `T`: for each key, a strategy, or, when the
 * key's value is a plain object, an object of strategies for that value's keys
 */
type MergeDeepByFields<T> = {
  [K in keyof T]?:
    | FieldStrategy<T[K]>
    | (T[K] extends readonly unknown[]
        ? never
        : T[K] extends PlainObject
          ? MergeDeepByFields<T[K]>
          : never)
}

type IsUnion<V, Whole = V> = V extends unknown
  ? [Whole] extends [V]
    ? false
    : true
  : never

/**
 * Whether the patch type stops at a value of type `V` and takes it whole: an
 * array, a dictionary such as `Record<string, Layer>`, a union of objects, or
 * any value that is not a plain object. With part of a dictionary entry or of a
 * union member, the walk can return a value the result type does not allow: an
 * entry with a key missing, or a mix of two union members.
 */
// The tuples stop the check from running once per member of a union
type IsWhole<V> = [V] extends [readonly unknown[]]
  ? true
  : [V] extends [PlainObject]
    ? string extends keyof V
      ? true
      : true extends IsUnion<V>
        ? true
        : false
    : true

/**
 * The patch `mergeDeepBy` takes for a base `T` and `fields` of type `F`. Every
 * key is optional, in `T` and in each plain object inside it. Some keys take
 * only a whole value, with none of its keys left out: a key with a strategy in
 * `fields`, an array, a dictionary, eg. `Record<string, Layer>`, a union of
 * objects, a key that can be `undefined` or `null`, eg. `camera?: Camera`, and
 * a key typed by an `interface`.
 */
type MergeDeepByPatch<T, F = undefined> = {
  [K in keyof T]?: K extends keyof F
    ? F[K] extends (...params: never[]) => unknown
      ? T[K]
      : MergeDeepByPatch<T[K], F[K]>
    : IsWhole<T[K]> extends true
      ? T[K]
      : MergeDeepByPatch<T[K]>
}

/**
 * The type of a key in the result, from the key's type `V` and its strategy
 * `S`. TypeScript cannot work out what a generic strategy returns for `V`, so
 * this type checks for `PickStrategy` and `ReplaceStrategy` first, then infers
 * the return type of any other strategy
 */
type StrategyResult<S, V> =
  IsPickStrategy<S> extends true
    ? V
    : S extends (left: never) => (...params: never[]) => unknown
      ? unknown
      : S extends ReplaceStrategy
        ? V | undefined
        : S extends (left: V, right: V | undefined) => infer R
          ? V | R
          : never

/**
 * The result of `mergeDeepBy`: `T`, where each key with a strategy in `fields`
 * has its own type or the type that strategy returns
 */
type MergeDeepByResult<T, F = undefined> = {
  [K in keyof T]: K extends keyof F
    ? F[K] extends (...params: never[]) => unknown
      ? StrategyResult<F[K], T[K]>
      : MergeDeepByResult<T[K], F[K]>
    : T[K]
}

type MergeDeepByOptions<S, F> = {
  /**
   * Picks the value at each key that `mergeDeepBy` does not walk into, unless
   * `fields` has a strategy for that key
   */
  strategy: S
  /** A strategy per key, at any depth. A strategy stops the walk at its key */
  fields?: F
}

// A curried function, eg. defaultTo, passes as a PickStrategy, see
// IsPickStrategy. It can return anything, so the result is PlainObject
type MergeDeepByReturn<S, T, F> =
  IsPickStrategy<S> extends true ? MergeDeepByResult<T, F> : PlainObject

type MergeDeepByFn = {
  <
    T extends PlainObject,
    S extends PickStrategy,
    F extends MergeDeepByFields<T> | undefined = undefined,
  >(
    options: S | MergeDeepByOptions<S, F>,
    base: T,
    patch: MergeDeepByPatch<T, F>
  ): MergeDeepByReturn<S, T, F>
  <
    T extends PlainObject,
    S extends PickStrategy,
    F extends MergeDeepByFields<T> | undefined = undefined,
  >(
    options: S | MergeDeepByOptions<S, F>,
    base: T
  ): (patch: MergeDeepByPatch<T, F>) => MergeDeepByReturn<S, T, F>
}

type Strategy = (left: unknown, right: unknown) => unknown

// Walk the patch. `ancestors` contains each patch object the walk is inside of.
// When a value in the patch is one of them, the walk does not walk into it
// again, and passes it to the strategy
const _mergeDeepBy = (
  strategy: Strategy,
  fields: PlainObject | undefined,
  base: PlainObject,
  patch: PlainObject,
  path: string,
  ancestors: WeakSet<object>
): PlainObject => {
  // A spread copies the symbol keys too, as in mergeBy
  const result: PlainObject = { ...base }

  ancestors.add(patch)

  const keys = Object.keys(patch)

  for (let i = 0, length = keys.length; i < length; i++) {
    const key = keys[i]!
    // Read from the copy: a non-enumerable key of the base stays out, and a
    // getter of the base runs once
    const left = Object.hasOwn(result, key) ? result[key] : undefined
    const right = patch[key]
    const field =
      fields !== undefined && Object.hasOwn(fields, key)
        ? fields[key]
        : undefined

    if (typeof field === "function") {
      _setOwn(result, key, (field as Strategy)(left, right))
      continue
    }

    // The type MergeDeepByFields allows an object in fields only at a key whose
    // value is a plain object. These two guards check the same at run time, on
    // the base and on the patch
    if (field !== undefined) {
      if (!isPlainObject(left)) {
        throw new TypeError(
          `@asd14/m/mergeDeepBy: expected 'base.${path}${key}' to be 'Object', got '${type(left)}'`
        )
      }

      if (!isPlainObject(right)) {
        throw new TypeError(
          `@asd14/m/mergeDeepBy: expected 'patch.${path}${key}' to be 'Object', got '${type(right)}'`
        )
      }
    }

    _setOwn(
      result,
      key,
      isPlainObject(left) && isPlainObject(right) && !ancestors.has(right)
        ? _mergeDeepBy(
            strategy,
            field as PlainObject | undefined,
            left,
            right,
            `${path}${key}.`,
            ancestors
          )
        : strategy(left, right)
    )
  }

  ancestors.delete(patch)

  return result
}

// Check each entry of fields once, when mergeDeepBy gets its options and before
// it gets a patch, as _buildPatch checks a patcher. `visited` contains each
// fields object already checked, so one that contains itself is checked once
const _guardFields = (
  fields: PlainObject,
  path: string,
  visited: WeakSet<object>
): void => {
  visited.add(fields)

  const keys = Object.keys(fields)

  for (let i = 0, length = keys.length; i < length; i++) {
    const key = keys[i]!
    const field = fields[key]

    if (isPlainObject(field)) {
      if (!visited.has(field)) {
        _guardFields(field, `${path}.${key}`, visited)
      }
    } else if (typeof field !== "function" && field !== undefined) {
      throw new TypeError(
        `@asd14/m/mergeDeepBy: expected '${path}.${key}' to be 'Function' or 'Object', got '${type(field)}'`
      )
    }
  }
}

const _toOptions = (
  options: unknown
): { strategy: Strategy; fields: PlainObject | undefined } => {
  if (typeof options === "function") {
    return { strategy: options as Strategy, fields: undefined }
  }

  if (!isPlainObject(options)) {
    throw new TypeError(
      `@asd14/m/mergeDeepBy: expected 'options' to be 'Function' or 'Object', got '${type(options)}'`
    )
  }

  // Read own keys only, so a `strategy` or `fields` key set on Object.prototype
  // is not read as an option
  const strategy = Object.hasOwn(options, "strategy")
    ? options["strategy"]
    : undefined
  const fields = Object.hasOwn(options, "fields")
    ? options["fields"]
    : undefined

  if (typeof strategy !== "function") {
    throw new TypeError(
      `@asd14/m/mergeDeepBy: expected 'options.strategy' to be 'Function', got '${type(strategy)}'`
    )
  }

  if (fields === undefined) {
    return { strategy: strategy as Strategy, fields }
  }

  if (!isPlainObject(fields)) {
    throw new TypeError(
      `@asd14/m/mergeDeepBy: expected 'options.fields' to be 'Object', got '${type(fields)}'`
    )
  }

  _guardFields(fields, "options.fields", new WeakSet())

  return { strategy: strategy as Strategy, fields }
}

/**
 * Lay a **patch** object over a **base** object at every depth, using a
 * strategy function to reconcile the two.
 *
 * The walk visits each key of the patch, with `left` the base's value and
 * `right` the patch's. The first case that matches applies:
 *
 * 1. `fields` has a strategy for the key: it picks the value
 * 2. `fields` has an object for the key: walk into both sides with its
 *    strategies. Both sides must be plain objects, else it throws
 * 3. both sides are plain objects: walk into them
 * 4. else: `strategy` picks the value
 *
 * A key only in the base keeps its value. An array, a `Date` or any other value
 * that is not a plain object is one value: the strategy gets it whole. When an
 * object in the patch contains itself, eg. `patch.self = patch`, `mergeDeepBy`
 * does not walk into it a second time: the strategy gets it as one value. A key
 * named like a member of `Object.prototype`, eg. `"__proto__"` or
 * `"toString"`, stays an own key of the result.
 *
 * `strategy` must return one of its two values, eg. `definedWins` or
 * `somethingWins`, so that the result has the base's type.
 *
 * The walk recurses once per level. A base and a patch both nested deeper than
 * the stack, about 5,000 levels, throw a `RangeError`.
 *
 * The walk enters an object once for each key that points to it. When the
 * patch puts the same object under two keys, level after level, and the base
 * has an object under both keys at each level, the work doubles with each
 * level. Eg. a `postMessage` patch where each level is
 * `{ prev: child, next: child }`, over a linked list with `prev` and `next`
 * keys. A JSON patch never puts the same object under two keys.
 *
 * Check an untrusted patch, eg. a request body, against a schema first. The
 * walk writes every key and value the patch has, and TypeScript does not check
 * what `JSON.parse` returns.
 *
 * The result shares objects with the base and the patch: each nested object the
 * patch leaves out is the same object as in the base, and each value a
 * strategy picks is the same object as in the base or the patch. Freeze the
 * base at every depth, so that a write to the result cannot change it.
 *
 * A strategy gets `right` unchecked: an untrusted patch can have a value of any
 * type there, so check it before you use it. `left` is not a copy: when it is
 * an object, it is the same object the base has, so never write into it.
 *
 * Input is never mutated - always returns a new object.
 *
 * @param {Function|Object} options - A strategy that returns one of its two
 * values, or `{ strategy, fields }`
 * @param {Object} base - The object to lay the patch over, eg. the defaults
 * @param {Object} patch - The object laid over the base
 *
 * @returns {Object} A new object, of the base's type when each strategy
 * returns its key's type
 *
 * @throws {TypeError} When `fields` has an object for a key, and the base or
 * the patch has no plain object there, eg. `expected 'patch.account' to be
 * 'Object', got 'Array'`
 * @throws {RangeError} When the base and the patch are both nested deeper than
 * the stack, about 5,000 levels
 *
 * @example
 * const defaults = {
 *   camera: { x: 0, zoom: 1 },
 *   mode: "view",
 *   panels: { isDebugOpen: false, isHelpOpen: false },
 * }
 *
 * mergeDeepBy(definedWins, defaults, {
 *   camera: { zoom: 2 },
 *   mode: undefined,
 *   panels: { isDebugOpen: true },
 * })
 * // => {
 * //   camera: { x: 0, zoom: 2 },
 * //   mode: "view",
 * //   panels: { isDebugOpen: true, isHelpOpen: false },
 * // }
 *
 * mergeDeepBy(
 *   { strategy: definedWins, fields: { mode: rightWins } },
 *   defaults,
 *   { mode: undefined }
 * ).mode
 * // => undefined
 *
 * pipe(
 *   mergeDeepBy(definedWins, defaults),
 *   read("camera")
 * )({ camera: { zoom: 2 } })
 * // => { x: 0, zoom: 2 }
 *
 * // An array is one value: `definedWins` picks the patch's array whole
 * mergeDeepBy(definedWins, { tags: ["a", "b"] }, { tags: ["c"] })
 * // => { tags: ["c"] }
 *
 * @name mergeDeepBy
 * @tag Object
 *
 * @see {@link mergeBy} to merge one level, with the strategy on each key
 * @see {@link definedWins} to keep the base value where the patch's value is `undefined`
 * @see {@link rightWins} for a key in `fields`, to take the patch's value, `undefined` included
 * @see {@link somethingWins} to keep the base value on `null` and `NaN` too, eg. for a JSON patch
 */
const mergeDeepBy = ((...params: unknown[]) => {
  const { strategy, fields } = _toOptions(params[0])
  const base = params[1]

  if (!isPlainObject(base)) {
    throw new TypeError(
      `@asd14/m/mergeDeepBy: expected 'base' to be 'Object', got '${type(base)}'`
    )
  }

  const run = (patch: unknown): PlainObject => {
    if (!isPlainObject(patch)) {
      throw new TypeError(
        `@asd14/m/mergeDeepBy: expected 'patch' to be 'Object', got '${type(patch)}'`
      )
    }

    return _mergeDeepBy(strategy, fields, base, patch, "", new WeakSet())
  }

  // @signature (options, base) => (patch)
  if (params.length === 2) {
    return run
  }

  // @signature (options, base, patch)
  return run(params[2])
}) as MergeDeepByFn

export { mergeDeepBy }
export type {
  FieldStrategy,
  MergeDeepByFields,
  MergeDeepByFn,
  MergeDeepByOptions,
  MergeDeepByPatch,
  MergeDeepByResult,
}

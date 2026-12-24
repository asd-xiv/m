import type { Merge, PlainObject } from "../../types/object.ts"
import { isPlainObject } from "../is/is.ts"
import { type } from "../type/type.ts"
import { _setOwn } from "#self/_utils/set-own.ts"

type MergeAll<T extends readonly PlainObject[]> = T extends readonly [
  infer Head extends PlainObject,
  ...infer Rest extends PlainObject[],
]
  ? Rest extends []
    ? Head
    : Merge<Head, MergeAll<Rest>>
  : PlainObject

// The arguments of each call form, one tuple per form
type MergeParams =
  | readonly [objects: readonly PlainObject[]]
  | readonly [first: PlainObject]
  | readonly [PlainObject, PlainObject, ...PlainObject[]]

// What each call form returns: a step for one object, else the merged objects
type MergeResult<Params> = Params extends readonly [infer Only]
  ? Only extends readonly PlainObject[]
    ? MergeAll<Only>
    : Only extends PlainObject
      ? <B extends PlainObject>(second: B) => Merge<Only, B>
      : never
  : Params extends readonly PlainObject[]
    ? MergeAll<Params>
    : never

// One signature, not an overload per form: TypeScript types a function passed
// as a value, eg. `map(merge, rows)`, by its last overload, and cannot infer a
// generic overload's type from there. It can infer one signature's
type MergeFn = <Params extends MergeParams>(
  ...params: Params
) => MergeResult<Params>

const _merge = (objects: readonly PlainObject[]): PlainObject => {
  // One result, written key by key: a spread of the result for each object
  // copies it again each time, which grows with the square of the input
  const result: PlainObject = {}

  for (const object of objects) {
    for (const key of Object.keys(object)) {
      _setOwn(result, key, object[key])
    }
  }

  return result
}

/**
 * Shallow-merge objects left-to-right. Right-most properties win. Every item
 * must be a plain object. Copies own string keys: a symbol key is left out.
 *
 * A `"__proto__"` key stays an own key, and the prototype never changes.
 * `Object.assign` differs here: it assigns each key, so an own `"__proto__"`
 * key from `JSON.parse` replaces the prototype of its target.
 *
 * Accepts variadic objects, an array of objects, or a single object
 * (curried, returns a function expecting the second object).
 *
 * Input is never mutated - always returns a new object.
 *
 * @param {Object} objects - Two or more objects to merge (variadic or array)
 *
 * @returns {Object} New object with all properties merged left-to-right
 *
 * @example
 * merge({ a: 1 }, { b: 2 }, { a: 3 })
 * // => { a: 3, b: 2 }
 *
 * merge([{ a: 1 }, { b: 2 }])
 * // => { a: 1, b: 2 }
 *
 * merge({ a: 1 })({ a: 2, b: 3 })
 * // => { a: 2, b: 3 }
 *
 * // In a pipe - the incoming object wins over the defaults
 * type ToMergedOverrides = (input: { overrides: { port: number } }) => {
 *   host: string
 *   port: number
 * }
 *
 * const toMergedOverrides: ToMergedOverrides = pipe(
 *   read("overrides"),
 *   merge({ host: "localhost", port: 3000 })
 * )
 *
 * toMergedOverrides({ overrides: { port: 8080 } })
 * // => { host: "localhost", port: 8080 }
 *
 * @name merge
 * @tag Object
 *
 * @see {@link mergeBy}
 */
const merge = ((...parameters: unknown[]) => {
  const first = parameters[0]

  if (!isPlainObject(first) && !Array.isArray(first)) {
    throw new TypeError(
      `@asd14/m/merge: expected 'first' to be 'Object' or 'Array', got '${type(first)}'`
    )
  }

  // @signature ([a, b, c])
  if (parameters.length === 1 && Array.isArray(first)) {
    for (let index = 0, length = first.length; index < length; index++) {
      if (!isPlainObject(first[index])) {
        throw new TypeError(
          `@asd14/m/merge: expected 'objects[${index}]' to be 'Object', got '${type(first[index])}'`
        )
      }
    }

    return _merge(first as PlainObject[])
  }

  // @signature (a) => (b)
  if (parameters.length === 1) {
    return (next: PlainObject) => {
      if (!isPlainObject(next)) {
        throw new TypeError(
          `@asd14/m/merge: expected 'second' to be 'Object', got '${type(next)}'`
        )
      }

      return _merge([first as PlainObject, next])
    }
  }

  // @signature (a, b, ...rest)
  for (let index = 0, length = parameters.length; index < length; index++) {
    if (!isPlainObject(parameters[index])) {
      throw new TypeError(
        `@asd14/m/merge: expected 'objects[${index}]' to be 'Object', got '${type(parameters[index])}'`
      )
    }
  }

  return _merge(parameters as PlainObject[])
}) as MergeFn

export { merge }
export type { MergeFn }

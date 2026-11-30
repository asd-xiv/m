import type { PlainObject } from "../../types/object.js"

import { isPlainObject } from "../is/is.js"
import { type } from "../type/type.js"
import { _setOwn } from "../utils/set-own.js"

type DeepFlatten<T> = T extends readonly (infer U)[] ? DeepFlatten<U> : T

// Flattens `Level` nested levels. A `level` that is not a literal number is
// unknown at the type level, so the elements are `unknown`
type FlattenLevel<
  T,
  Level extends number,
  Depth extends unknown[] = [],
> = number extends Level
  ? unknown
  : T extends readonly (infer U)[]
    ? Depth["length"] extends Level
      ? T
      : FlattenLevel<U, Level, [...Depth, unknown]>
    : T

// The input each first argument flattens: a level an array, a separator an
// object
type FlattenInputFor<LevelOrSeparator> = LevelOrSeparator extends number
  ? readonly unknown[]
  : LevelOrSeparator extends string
    ? PlainObject
    : never

// One argument: a level or a separator returns a pipe step, an array or an
// object is the input
type FlattenOne<First> = First extends number
  ? <T>(input: readonly T[]) => FlattenLevel<T, First>[]
  : First extends string
    ? (input: PlainObject) => PlainObject
    : First extends readonly (infer T)[]
      ? DeepFlatten<T>[]
      : First extends PlainObject
        ? PlainObject
        : never

// One signature per arity: overloads that differ only in the type of the first
// argument would compete, and TypeScript 7 reports the error of the last one
// only. Here the first argument decides what the input must be, read left to
// right, as in the curried form
type FlattenFn = {
  <First extends number | string | readonly unknown[] | PlainObject>(
    levelSeparatorOrInput: First
  ): FlattenOne<First>

  <
    LevelOrSeparator extends number | string,
    I extends FlattenInputFor<LevelOrSeparator>,
  >(
    levelOrSeparator: LevelOrSeparator,
    input: I
  ): LevelOrSeparator extends number
    ? I extends readonly (infer T)[]
      ? FlattenLevel<T, LevelOrSeparator>[]
      : never
    : LevelOrSeparator extends string
      ? PlainObject
      : never
}

// Pushes into `result`: a spread of a large child array into `push` would
// overflow the call stack. `ancestors` holds the arrays above `input`: an
// array that contains itself is kept as an item, as in `_flattenObject`
const _flattenArray = (
  input: readonly unknown[],
  level: number,
  result: unknown[] = [],
  ancestors = new WeakSet<readonly unknown[]>()
): unknown[] => {
  ancestors.add(input)

  for (let i = 0, length = input.length; i < length; i++) {
    const item = input[i]

    if (level > 0 && Array.isArray(item) && !ancestors.has(item)) {
      _flattenArray(item, level - 1, result, ancestors)
    } else {
      result.push(item)
    }
  }

  ancestors.delete(input)

  return result
}

// `ancestors` holds the objects above `input`: an object that contains itself
// is kept as a leaf
const _flattenObject = (
  input: PlainObject,
  separator: string,
  prefix: string | undefined,
  result: PlainObject,
  ancestors: WeakSet<object>
): PlainObject => {
  ancestors.add(input)

  const keys = Object.keys(input)

  for (let i = 0, length = keys.length; i < length; i++) {
    const key = keys[i]!
    const value = input[key]
    const fullKey = prefix === undefined ? key : `${prefix}${separator}${key}`

    // An empty object is a leaf, so `unflatten` can restore it
    if (
      isPlainObject(value) &&
      Object.keys(value).length !== 0 &&
      !ancestors.has(value)
    ) {
      _flattenObject(value, separator, fullKey, result, ancestors)
    } else {
      // A key that contains the separator lands on the key of a nested path,
      // eg. "user.role" and { user: { role } }. Throw, as unflatten does,
      // rather than let the last one win
      if (Object.hasOwn(result, fullKey)) {
        throw new TypeError(
          `@asd14/m/flatten: expected '${fullKey}' to be 'Unique', got 'Duplicate'`
        )
      }

      _setOwn(result, fullKey, value)
    }
  }

  ancestors.delete(input)

  return result
}

const _flatten = (
  input: unknown,
  level: number,
  separator: string
): unknown => {
  if (Array.isArray(input)) {
    return _flattenArray(input, level)
  }
  if (isPlainObject(input)) {
    return _flattenObject(input, separator, undefined, {}, new WeakSet())
  }

  throw new TypeError(
    `@asd14/m/flatten: expected 'input' to be 'Array' or 'Object', got '${type(input)}'`
  )
}

// Flatten `level` levels of an array
const _flattenLevels = (level: number, input: unknown): unknown => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/flatten: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  return _flattenArray(input, level)
}

// Flatten the keys of an object, joined with `separator`
const _flattenKeys = (separator: string, input: unknown): unknown => {
  if (!isPlainObject(input)) {
    throw new TypeError(
      `@asd14/m/flatten: expected 'input' to be 'Object', got '${type(input)}'`
    )
  }

  return _flattenObject(input, separator, undefined, {}, new WeakSet())
}

/**
 * Flatten nested arrays or objects.
 *
 * For arrays, concatenates nested arrays into a single flat array, down to
 * `level` levels.
 * For objects, joins nested keys with a separator into a flat structure.
 *
 * It recurses, so the stack limits the depth: an array or an object nested a
 * few thousand levels deep throws a `RangeError`. `JSON.parse` accepts any
 * depth, so check the depth of untrusted input first, if it can be that deep.
 *
 * Input is never mutated - always returns a new array or object.
 *
 * Only a plain object is flattened. An empty object, a `Date`, a `Map` and a
 * class instance stay as values. An array or an object that contains itself
 * stays as a value too.
 *
 * A number before an array is the level, the number of array levels to
 * flatten, `Infinity` by default. For all levels, call `flatten(input)`:
 * `Infinity` is a `number` to TypeScript, so `flatten(Infinity, input)` returns
 * `unknown[]`. A string before an object is the separator, `"."` by default.
 * With either alone, `flatten` returns a pipe step. One object alone is the
 * input, even with a `level` or `separator` key.
 *
 * @param {number|string} [levelOrSeparator] - The level for an array, or the separator for an object
 * @param {Array|Object} input - Array or object to flatten
 *
 * @returns {Array|Object} Flattened result
 *
 * @throws {TypeError} When two entries flatten to the same key, eg. the key
 * `"user.role"` next to `{ user: { role } }`:
 * `@asd14/m/flatten: expected 'user.role' to be 'Unique', got 'Duplicate'`
 * @throws {RangeError} When the input is nested deeper than the stack allows
 *
 * @example
 * flatten([1, [2], [3, [4]]])
 * // => [1, 2, 3, 4]
 *
 * flatten({ a: { b: 1, c: { d: 2 } } })
 * // => { "a.b": 1, "a.c.d": 2 }
 *
 * flatten(1, [1, [2, [3]]])
 * // => [1, 2, [3]]
 *
 * flatten("__", { a: { b: 1 } })
 * // => { a__b: 1 }
 *
 * pipe(read("tags"), flatten(1))({
 *   tags: [[1], [2, [3]]]
 * })
 * // => [1, 2, [3]]
 *
 * pipe(read("meta"), flatten("/"))({
 *   meta: { a: { b: 1 } }
 * })
 * // => { "a/b": 1 }
 *
 * flatten({ a: {}, b: { c: new Date(0) } })
 * // => { a: {}, "b.c": new Date(0) }
 *
 * @name flatten
 * @tag Array
 *
 * @see {@link unflatten} to rebuild the nested object from the flat keys
 */
const flatten = ((...params: unknown[]) => {
  const [first, input] = params

  // A number is the level, for an array. A string is the separator, for an
  // object. Neither can be the input, so one argument of either is a pipe step
  if (params.length === 1) {
    // @signature (level) => (input)
    if (typeof first === "number") {
      return (input: unknown) => _flattenLevels(first, input)
    }

    // @signature (separator) => (input)
    if (typeof first === "string") {
      return (input: unknown) => _flattenKeys(first, input)
    }

    // @signature (input)
    return _flatten(first, Infinity, ".")
  }

  // @signature (level, input)
  if (typeof first === "number") {
    return _flattenLevels(first, input)
  }

  // @signature (separator, input)
  if (typeof first === "string") {
    return _flattenKeys(first, input)
  }

  // Name the argument the input asks for, eg. for the options object of 10.x
  if (Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/flatten: expected 'level' to be 'Number', got '${type(first)}'`
    )
  }

  if (isPlainObject(input)) {
    throw new TypeError(
      `@asd14/m/flatten: expected 'separator' to be 'String', got '${type(first)}'`
    )
  }

  return _flatten(input, Infinity, ".")
}) as FlattenFn

export { flatten }
export type { FlattenFn }

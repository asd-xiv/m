import type { ToArray } from "../../types/array.ts"
import type { DeepValue } from "../../types/object.ts"

import { type } from "../type/type.ts"
import { _readPath } from "#self/_utils/read-path.ts"

type PluckPath = readonly (string | number)[]

// The keys of T as the strings `pluck` accepts: `8` of a `Record<number, User>`
// is "8". An `unknown` item, eg. of `JSON.parse(text)`, can have any key
type KeyName<T> = unknown extends T ? string : `${keyof T & (string | number)}`

// The key K, when T lacks it, else `never`. A path is not checked, as in
// `read`. A key typed `string` does not say which key it is
type MissingKey<T, K> = K extends string
  ? string extends K
    ? never
    : Exclude<K, KeyName<T>>
  : never

// The key that each item must have besides the keys of T. `unknown` asks for
// nothing, where `Record<never, unknown>` would reject a `null` item
type RequiredKey<T, K> = [MissingKey<T, K>] extends [never]
  ? unknown
  : Record<MissingKey<T, K>, unknown>

type PluckFn = {
  // Curried. T is on the returned step, so TypeScript infers it from the input.
  // Each item must also have the key that T lacks, so a mistyped key is an
  // error
  <const K extends string | PluckPath>(
    key: K
  ): <T>(
    input: readonly (T & RequiredKey<T, K>)[]
  ) => DeepValue<T, ToArray<K>>[]

  // Uncurried. For a mistyped key, the parameter takes the keys of T, so the
  // error lists them
  <T, const K extends string | PluckPath>(
    key: [MissingKey<T, K>] extends [never] ? K : NoInfer<KeyName<T>>,
    input: readonly T[]
  ): DeepValue<T, ToArray<K>>[]
}

const _pluck = (path: PluckPath, input: unknown): unknown[] => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/pluck: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  const result: unknown[] = []

  for (let i = 0, length = input.length; i < length; i++) {
    result.push(_readPath(path, input[i]))
  }

  return result
}

/**
 * Read one key, or one path, of each object in an array.
 *
 * Input is never mutated - always returns a new array.
 *
 * A missing key gives `undefined`, so the result has one value per object. Only
 * own keys count: a key that is only on the prototype, eg. a getter or a method
 * of a class, gives `undefined` too, though its type says otherwise.
 *
 * When the key comes from outside, eg. a query string, first check that it is
 * one you allow, because `pluck` reads a secret too, eg. `password`. Reject an
 * empty path as well: it returns each object whole.
 *
 * @param {string|Array} key - Key, or array of keys for deep access. TypeScript
 * reports a mistyped key, but not a mistyped path
 * @param {Array} [input] - Array of objects to read from
 *
 * @returns {Array} New array with the value of each object
 *
 * @example
 * const posts = [
 *   { title: "Buy milk", author: { name: "Ada" }, tag: "home" },
 *   { title: "Release v1", author: { name: "Bob" } }
 * ]
 *
 * pluck("title", posts)
 * // => ["Buy milk", "Release v1"]
 *
 * // A list is one path, not several keys
 * pluck(["author", "name"], posts)
 * // => ["Ada", "Bob"]
 *
 * // In a pipe with a declared type
 * type Post = { title: string; tag?: string }
 *
 * type FindHomeTitles = (posts: Post[]) => string[]
 *
 * const findHomeTitles: FindHomeTitles = pipe(
 *   filterWith({ tag: "home" }),
 *   pluck("title")
 * )
 *
 * findHomeTitles(posts)
 * // => ["Buy milk"]
 *
 * // An object without the key
 * pluck("tag", posts)
 * // => ["home", undefined]
 *
 * // An error inherits its name
 * pluck("name", [new Error("Not found")])
 * // => [undefined]
 *
 * @name pluck
 * @tag Array
 *
 * @see {@link read} to read from one object
 * @see {@link pick} to keep several keys of each object, eg.
 * `map(pick(["id", "title"]), posts)`
 * @see {@link map} to compute a value from each item
 */
const pluck = ((...params: unknown[]) => {
  const key = params[0]

  if (typeof key !== "string" && !Array.isArray(key)) {
    throw new TypeError(
      `@asd14/m/pluck: expected 'key' to be 'String' or 'Array', got '${type(key)}'`
    )
  }

  const path = Array.isArray(key) ? key : [key]

  // @signature (key) => (input)
  if (params.length === 1) {
    return (input: unknown) => _pluck(path, input)
  }

  // @signature (key, input)
  return _pluck(path, params[1])
}) as PluckFn

export { pluck }
export type { PluckFn }

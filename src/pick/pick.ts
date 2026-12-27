import type { DeclaredKey } from "../../types/_declared-key.ts"
import type { PlainObject } from "../../types/object.ts"
import type { Simplify } from "../../types/simplify.ts"

import { isPlainObject } from "../is/is.ts"
import { type } from "../type/type.ts"
import { _setOwn } from "#self/_utils/set-own.ts"

// The fields of T under the keys `pick` accepts, which are strings: `1` is "1"
type StringKeys<T> = { [K in keyof T as `${K & (string | number)}`]: T[K] }

// The keys of K that a list of type P can lack:
// - any key of an array, eg. `("id" | "name")[]`, which can be empty
// - "name" in `["id", "name" | "password"]`, where the item can be "password"
// - "name" in `["id", string]` and `["id", any]`, where the item can be any
//   string
// - "name" in `["id", "name"] | ["id"]`
type UncertainKey<P extends readonly string[], K> = P extends unknown
  ? K extends unknown
    ? number extends P["length"]
      ? K
      : true extends {
            [I in keyof P]: [Exclude<P[I], K>] extends [never] ? true : false
          }[number]
        ? never
        : K
    : never
  : never

// A field is required when the list has its key and T declares it as required,
// else optional. With an item typed `string`, any string can also read the
// result.
//
// `T extends unknown` lets a generic function read a field that the constraint
// of its T declares, eg. `id` of `T extends { id: number }`
type PickResult<T, P extends readonly string[]> = T extends unknown
  ? Simplify<
      Partial<Pick<StringKeys<T>, P[number] & keyof StringKeys<T>>> &
        Pick<
          StringKeys<T>,
          Exclude<
            DeclaredKey<StringKeys<T>>,
            UncertainKey<P, DeclaredKey<StringKeys<T>>>
          >
        > &
        Record<Exclude<P[number], keyof StringKeys<T>>, unknown>
    >
  : never

type PickFn = {
  // Curried. T is on the returned step, so TypeScript infers it from the input.
  // The input must also have each key that T lacks, so a mistyped key is an
  // error
  <const P extends readonly string[]>(
    keys: P
  ): <T extends PlainObject>(
    input: T & Record<Exclude<P[number], keyof StringKeys<T>>, unknown>
  ) => PickResult<T, P>

  // Uncurried. TypeScript checks `keys` against the keys of T, so its error
  // suggests the closest one. A list with an item typed `string` passes: its
  // type does not say which keys to check. `P &` also checks `keys` against a P
  // that the caller sets, so the result has no field its type leaves out
  <T extends PlainObject, const P extends readonly string[]>(
    keys: string extends P[number]
      ? P
      : P & readonly NoInfer<keyof StringKeys<T>>[],
    input: T
  ): PickResult<T, P>
}

const _pick = <T extends PlainObject, K extends keyof T>(
  keys: readonly K[],
  input: T
): Pick<T, K> => {
  if (!isPlainObject(input)) {
    throw new TypeError(
      `@asd14/m/pick: expected 'input' to be 'Object', got '${type(input)}'`
    )
  }

  const result: PlainObject = {}

  for (let i = 0, length = keys.length; i < length; i++) {
    const key = keys[i]!

    if (Object.hasOwn(input, key)) {
      _setOwn(result, key as string, input[key])
    }
  }

  return result as Pick<T, K>
}

/**
 * Copy the keys you list from an object into a new object.
 *
 * Input is never mutated - always returns a new object.
 *
 * Only own keys count: `pick` skips a key that the input lacks, or has only on
 * its prototype.
 *
 * When the keys come from outside, eg. a query string, first keep only the ones
 * you allow, because `pick` copies a secret too, eg. `password`.
 *
 * @param {readonly string[]} keys - Keys to copy
 * @param {Record<string, unknown>} input - Source object
 *
 * @returns {Object} A new object with only those keys
 *
 * @example
 * pick(["name", "age"], { name: "Alice", age: 30, role: "admin" })
 * // => { name: "Alice", age: 30 }
 *
 * pick(["name", "age"])({ name: "Alice", age: 30, role: "admin" })
 * // => { name: "Alice", age: 30 }
 *
 * // In a pipe with a declared type
 * type User = { id: number; name: string; role: string }
 *
 * type ToPublicJson = (user: User) => string
 *
 * const toPublicJson: ToPublicJson = pipe(pick(["id", "name"]), JSON.stringify)
 *
 * toPublicJson({ id: 1, name: "Alice", role: "admin" })
 * // => '{"id":1,"name":"Alice"}'
 *
 * // The list can lack a key, so its field is optional
 * const keys: ("name" | "role")[] = ["name"]
 *
 * pick(keys, { name: "Alice", role: "admin" }).role?.toUpperCase()
 * // => undefined
 *
 * // The input can lack a key, so its field is optional
 * const usersById: Record<string, { name: string }> = { "7": { name: "Ada" } }
 *
 * pick(["8"], usersById)["8"]?.name
 * // => undefined
 *
 * @name pick
 * @tag Object
 *
 * @see {@link read} to read one key that comes from outside. It returns
 * `undefined` for "constructor", which the result of `pick` inherits
 */
const pick = ((...params: unknown[]) => {
  const keys = params[0]

  if (!Array.isArray(keys)) {
    throw new TypeError(
      `@asd14/m/pick: expected 'keys' to be 'Array', got '${type(keys)}'`
    )
  }

  // A key that is not a string passes the check of _setOwn, then the
  // assignment turns it into one, eg. ["__proto__"] into "__proto__"
  for (let i = 0, length = keys.length; i < length; i++) {
    if (typeof keys[i] !== "string") {
      throw new TypeError(
        `@asd14/m/pick: expected 'keys[${i}]' to be 'String', got '${type(keys[i])}'`
      )
    }
  }

  // @signature (keys) => (input)
  if (params.length === 1) {
    return (input: unknown) => _pick(keys as string[], input as PlainObject)
  }

  // @signature (keys, input)
  return _pick(keys as string[], params[1] as PlainObject)
}) as PickFn

export { pick }
export type { PickFn }

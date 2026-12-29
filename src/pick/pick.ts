import type { DeclaredKey } from "../../types/_declared-key.ts"
import type { KeyList } from "../../types/_key-list.ts"
import type { ListedKey } from "../../types/_listed-key.ts"
import type { StringKeys } from "../../types/_string-keys.ts"
import type { UncertainKey } from "../../types/_uncertain-key.ts"
import type { PlainObject } from "../../types/object.ts"
import type { Simplify } from "../../types/simplify.ts"

import { isPlainObject } from "../is/is.ts"
import { type } from "../type/type.ts"
import { _guardKeys } from "#self/_utils/guard-keys.ts"
import { _setOwn } from "#self/_utils/set-own.ts"

// The plain key of an item, eg. "password" of `Field.Password`. With a brand, it
// is `string`, because TypeScript finds no field by such a key:
// `Pick<T, "password" & { __brand: "Secret" }>` is `{}`
type PlainKey<K> = K extends `${infer Name}` ? Name : string

// The keys of a list of type P that T has only through an index signature, eg.
// "8" of a `Record<string, User>`. `PickResult` keeps them apart from the
// declared ones, because TypeScript reduces `"id" | string` to `string`
type IndexedKey<T, P extends readonly string[]> = PlainKey<
  Exclude<P[number], DeclaredKey<T>>
> &
  Exclude<keyof T, DeclaredKey<T>>

// A field is required when the list has its key and T declares it as required,
// else optional. With an item typed `string`, any string can also read the
// result.
//
// `T extends unknown` lets a generic function read a field that the constraint
// of its T declares, eg. `id` of `T extends { id: number }`
type PickResult<T, P extends readonly string[]> = T extends unknown
  ? Simplify<
      Partial<Pick<StringKeys<T>, ListedKey<StringKeys<T>, P>>> &
        Partial<Pick<StringKeys<T>, IndexedKey<StringKeys<T>, P>>> &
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

  // Uncurried. A mistyped key is an error on `keys`
  <T extends PlainObject, const P extends readonly string[]>(
    keys: KeyList<T, P>,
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
 * @see {@link omit} to list the keys to leave out
 * @see {@link read} to read one key that comes from outside. It returns
 * `undefined` for "constructor", which the result of `pick` inherits
 */
const pick = ((...params: unknown[]) => {
  const keys = params[0]

  _guardKeys(keys, { fnName: "pick" })

  // @signature (keys) => (input)
  if (params.length === 1) {
    return (input: unknown) => _pick(keys, input as PlainObject)
  }

  // @signature (keys, input)
  return _pick(keys, params[1] as PlainObject)
}) as PickFn

export { pick }
export type { PickFn }

import type { DeclaredKey } from "../../types/_declared-key.ts"
import type { KeyList } from "../../types/_key-list.ts"
import type { StringKeys } from "../../types/_string-keys.ts"
import type { UncertainKey } from "../../types/_uncertain-key.ts"
import type { PlainObject } from "../../types/object.ts"
import type { Simplify } from "../../types/simplify.ts"

import { isPlainObject } from "../is/is.ts"
import { type } from "../type/type.ts"
import { _guardKeys } from "#self/_utils/guard-keys.ts"
import { _setOwn } from "#self/_utils/set-own.ts"

// The declared keys of T that a list of type P can have. A `Record` declares no
// key, so it stays a `Record`.
//
// `P[number]` finds the key of an item with a brand, eg.
// `string & { __brand: "Column" }`, and `${P[number]}` the key of an enum
// member, eg. `Field.Password`. On TypeScript 6 and 7.0, each one alone misses
// the other, because its intersection with `"password"` is `never`
type ListedKey<T, P extends readonly string[], K = DeclaredKey<T>> = K extends
  string | number
  ? [`${K}` & (P[number] | `${P[number]}`)] extends [never]
    ? never
    : K
  : never

// A field leaves the type only when the list has its key for sure. When the
// list can lack the key, the field can still be in the result, so it stays as
// optional: the type never hides a field that the result has.
//
// `T extends unknown` lets a generic function read a field that the constraint
// of its T declares, eg. `id` of `T extends { id: number }`
type OmitResult<T, P extends readonly string[]> = T extends unknown
  ? Simplify<
      { [K in keyof T as Exclude<K, ListedKey<T, P>>]: T[K] } & {
        [
          K in keyof T as K extends ListedKey<T, P>
            ? UncertainKey<P, `${K & (string | number)}`>
            : never
        ]?: T[K]
      }
    >
  : never

type OmitFn = {
  // Curried. T is on the returned step, so TypeScript infers it from the input.
  // The input must also have each key that T lacks, so a mistyped key is an
  // error
  <const P extends readonly string[]>(
    keys: P
  ): <T extends PlainObject>(
    input: T & Record<Exclude<P[number], keyof StringKeys<T>>, unknown>
  ) => OmitResult<T, P>

  // Uncurried. A mistyped key is an error on `keys`
  <T extends PlainObject, const P extends readonly string[]>(
    keys: KeyList<T, P>,
    input: T
  ): OmitResult<T, P>
}

const _omit = (
  omittedKeys: ReadonlySet<string>,
  input: unknown
): PlainObject => {
  if (!isPlainObject(input)) {
    throw new TypeError(
      `@asd14/m/omit: expected 'input' to be 'Object', got '${type(input)}'`
    )
  }

  // Not a spread and a `delete` per key, which is slower
  const result: Record<PropertyKey, unknown> = {}
  const inputKeys = Object.keys(input)

  for (let i = 0, length = inputKeys.length; i < length; i++) {
    const key = inputKeys[i]!

    if (!omittedKeys.has(key)) {
      _setOwn(result, key, input[key])
    }
  }

  // `keys` contains only strings, so each symbol key stays, as in `update`
  const source: Record<PropertyKey, unknown> = input
  const symbols = Object.getOwnPropertySymbols(input)

  for (let i = 0, length = symbols.length; i < length; i++) {
    const symbol = symbols[i]!

    if (Object.prototype.propertyIsEnumerable.call(input, symbol)) {
      result[symbol] = source[symbol]
    }
  }

  return result
}

/**
 * Copy an object without the keys you list.
 *
 * Input is never mutated - always returns a new object.
 *
 * A key is never a path: `"author.name"` does not leave `name` out of `author`.
 * So a secret inside another object stays, eg. `user.password` after
 * `omit(["password"], session)`. A symbol key stays too.
 *
 * TypeScript reports a mistyped key only when the type of the input declares its
 * keys. With a `Record`, or what `JSON.parse` returns,
 * `omit(["pasword"], input)` keeps `password` without an error.
 *
 * To send an object to a client, prefer `pick`. `omit` copies every field you do
 * not list, eg. a `resetToken` you add later, or a field that the type of the
 * object does not show.
 *
 * @param {readonly string[]} keys - Keys to leave out
 * @param {Record<string, unknown>} input - Source object
 *
 * @returns {Object} A new object with every other key
 *
 * @example
 * omit(["isEditing"], { id: 1, title: "Buy milk", isEditing: true })
 * // => { id: 1, title: "Buy milk" }
 *
 * // In a pipe with a declared type
 * type Todo = { id: number; title: string; isEditing: boolean }
 *
 * type ToJson = (todo: Todo) => string
 *
 * const toJson: ToJson = pipe(omit(["isEditing"]), JSON.stringify)
 *
 * toJson({ id: 1, title: "Buy milk", isEditing: true })
 * // => '{"id":1,"title":"Buy milk"}'
 *
 * // The type of `keys` allows "title", so `title` is optional in the result
 * const keys: ("title" | "isEditing")[] = ["isEditing"]
 *
 * omit(keys, { id: 1, title: "Buy milk", isEditing: true }).title?.toUpperCase()
 * // => "BUY MILK"
 *
 * @name omit
 * @tag Object
 *
 * @see {@link pick} to list the keys to keep
 * @see {@link update} to change a field in place of leaving it out
 */
const omit = ((...params: unknown[]) => {
  const keys = params[0]

  _guardKeys(keys, { fnName: "omit" })

  const omittedKeys = new Set(keys)

  // @signature (keys) => (input)
  if (params.length === 1) {
    return (input: unknown) => _omit(omittedKeys, input)
  }

  // @signature (keys, input)
  return _omit(omittedKeys, params[1])
}) as OmitFn

export { omit }
export type { OmitFn }

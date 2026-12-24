import type { Primitive, Property } from "./basic.ts"
import type { Simplify } from "./simplify.ts"

/**
 * Widen a literal type, as a `let` does: `"done"` to `string`, `0` to
 * `number`, `true` to `boolean`. Any other type stays as it is.
 */
type Widen<V> = V extends string
  ? string
  : V extends number
    ? number
    : V extends boolean
      ? boolean
      : V

/**
 * The type a written value gives its field: the field's own type when the
 * value fits it, else the value's widened type.
 */
type Fit<Current, V> = [V] extends [Current] ? Current : Widen<V>

// The keys T declares by name. An empty object has every key of an index
// signature, and lacks a declared one
type DeclaredKey<T> = keyof {
  // eslint-disable-next-line @typescript-eslint/no-generated-empty-object-type -- only an empty object tells the two apart
  [K in keyof T as Record<never, never> extends Record<K, 1> ? never : K]: 1
}

// The value at one segment of a path. An index into an array, or a key of a
// `Record`, may miss, so its value includes `undefined`, as with
// `noUncheckedIndexedAccess`. A tuple index, `length` and a declared key do not
type SegmentValue<T, K extends keyof T> = T extends readonly unknown[]
  ? K extends number
    ? number extends T["length"]
      ? T[K] | undefined
      : T[K]
    : T[K]
  : K extends DeclaredKey<T>
    ? T[K]
    : T[K] | undefined

// The other spelling of a segment, when T declares that one, or `never`.
// JavaScript reads `8` and `"8"` as one key
type OtherSpelling<T, K> = K extends number
  ? Extract<`${K}`, keyof T>
  : K extends `${infer N extends number}`
    ? N extends keyof T
      ? N
      : never
    : never

// The value at a key T does not declare: `undefined` for a literal key, and
// `unknown` where the type does not say which key it is, or what T contains
type MissValue<T, K> = unknown extends T
  ? unknown
  : string extends K
    ? unknown
    : number extends K
      ? unknown
      : undefined

export type PlainObject = Record<string, unknown>

/**
 * Merge two types, with properties from U overriding properties from T.
 *
 * @example
 * type User = { id: number; name: string; email: string }
 * type UserUpdate = { name?: string; age: number }
 *
 * Merge<User, UserUpdate>
 * // => {
 * //   id: number
 * //   email: string
 * //   name?: string
 * //   age: number
 * // }
 */
export type Merge<T, U> = Omit<T, keyof U> & U

/**
 * Make all properties in T optional recursively.
 *
 * @example
 * type Config = {
 *   database: {
 *     host: string
 *   }
 *   cache: boolean
 * }
 *
 * DeepPartial<Config>
 * // => {
 * //   database?: {
 * //     host?: string
 * //   }
 * //   cache?: boolean
 * // }
 */
export type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T

/**
 * Resolve the type at a given path in T. An index into an array, a key of a
 * `Record`, or a path through an optional key, may miss, so its type includes
 * `undefined`. A path that is not a literal, eg. `string[]`, is `unknown`.
 *
 * @example
 * DeepValue<{ name: string }, ["name"]>
 * // => string
 *
 * DeepValue<{ a: { b: number } }, ["a", "b"]>
 * // => number
 *
 * DeepValue<{ a?: { b: number } }, ["a", "b"]>
 * // => number | undefined
 *
 * DeepValue<number[][], [number, number]>
 * // => number | undefined
 *
 * DeepValue<[number, string], [1]>
 * // => string
 *
 * DeepValue<Record<string, number>, ["total"]>
 * // => number | undefined
 *
 * DeepValue<{ a: string }, ["b"]>
 * // => undefined
 *
 * DeepValue<{ a: string }, string[]>
 * // => unknown
 */
export type DeepValue<
  T,
  Path extends readonly Property[],
> = Path extends readonly [
  infer First,
  ...infer Rest extends readonly Property[],
]
  ? // Distribute, so a path reads on through an optional key. `read` stops at a
    // primitive, so the `length` of a string is `undefined`
    T extends Primitive | null | undefined
    ? undefined
    : First extends keyof T
      ? DeepValue<SegmentValue<T, First>, Rest>
      : [OtherSpelling<T, First>] extends [never]
        ? MissValue<T, First>
        : DeepValue<SegmentValue<T, OtherSpelling<T, First>>, Rest>
  : Path extends readonly []
    ? T
    : unknown

/**
 * Resolve the type of T after writing V at a given path. A missing step
 * becomes an array before an index segment, and an object before any other.
 * An index on an array widens its items to the old item or the written one.
 *
 * @example
 * DeepWrite<{ id: number; status: "todo" | "done" }, ["status"], "done">
 * // => { id: number; status: "todo" | "done" }, the value fits the field
 *
 * DeepWrite<{ id: number; name: string }, ["name"], boolean>
 * // => { id: number; name: boolean }, it does not
 *
 * DeepWrite<{ id: number }, ["tag"], "x">
 * // => { id: number; tag: string }, a new key widens the literal
 *
 * DeepWrite<{ a: { b: number; c: string } }, ["a", "b"], string>
 * // => { a: { b: string; c: string } }
 *
 * DeepWrite<{}, ["tags", 0], string>
 * // => { tags: string[] }
 *
 * DeepWrite<number[], [0], string>
 * // => (number | string)[]
 */
export type DeepWrite<
  T,
  Path extends readonly Property[],
  V,
> = Path extends readonly [
  infer First extends Property,
  ...infer Rest extends readonly Property[],
]
  ? T extends readonly (infer Item)[]
    ? First extends number
      ? Rest extends readonly []
        ? [V] extends [Item]
          ? Item[]
          : (Item | Widen<V>)[]
        : (Item | DeepWrite<Item, Rest, V>)[]
      : unknown
    : Simplify<
        {
          [
            K in keyof T as [K] extends [First]
              ? [First] extends [K]
                ? never
                : K
              : K
          ]: T[K]
        } & {
          [K in First]: Rest extends readonly []
            ? First extends keyof T
              ? Fit<T[First], V>
              : Widen<V>
            : DeepWrite<
                First extends keyof T
                  ? | Exclude<T[First], undefined>
                    | (undefined extends T[First]
                        ? Rest extends readonly [number, ...unknown[]]
                          ? []
                          : object
                        : never)
                  : Rest extends readonly [number, ...unknown[]]
                    ? []
                    : object,
                Rest,
                V
              >
        }
      >
  : unknown

/**
 * Resolve the type of all leaf values of an object (union). An array is not a
 * leaf: its items are. A recursive type, eg. a tree, stops after 10 levels,
 * which loses no leaf type, since each level adds the same ones
 *
 * @example
 * DeepValues<{ a: number, b: string }>
 * // => number | string
 *
 * DeepValues<{ a: number, b: { c: string[] } }>
 * // => number | string
 */
export type DeepValues<
  T extends PlainObject,
  Depth extends unknown[] = [],
> = Depth["length"] extends 10
  ? never
  : {
      // `infer` checks each member of a union on its own, so an optional
      // object, eg. `Peer | undefined`, is walked, not kept as a leaf. An array
      // goes back in as the one key of an object, so the items of a nested
      // array resolve the same way
      [K in keyof T]: T[K] extends infer Value
        ? Value extends readonly unknown[]
          ? DeepValues<{ item: Value[number] }, [...Depth, unknown]>
          : Value extends PlainObject
            ? DeepValues<Value, [...Depth, unknown]>
            : Value
        : never
    }[keyof T]

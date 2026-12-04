export type Length<T extends unknown[]> = T["length"]

export type First<T extends unknown[]> = T extends [
  first: infer O,
  ...rest: unknown[],
]
  ? O
  : never

export type Last<T extends unknown[]> = T extends [
  ...rest: unknown[],
  last: infer O,
]
  ? O
  : never

export type DropFirst<T extends unknown[]> = T extends [
  first: unknown,
  ...rest: infer O,
]
  ? O
  : T

export type DropLast<T extends unknown[]> = T extends [
  ...rest: infer O,
  last: unknown,
]
  ? O
  : never

export type Top<I extends unknown[]> = I extends [
  ...top: infer O,
  last: unknown,
]
  ? O
  : never

export type Rest<I extends unknown[]> = I extends [
  first: unknown,
  ...rest: infer O,
]
  ? O
  : never

/**
 * Wrap a value that is not an array into a tuple of one. An array passes as it
 * is.
 *
 * @example
 * type Path = ToArray<"name">
 * // => ["name"]
 *
 * type Same = ToArray<["user", "name"]>
 * // => ["user", "name"]
 */
export type ToArray<T> = T extends readonly unknown[] ? T : [T]

/**
 * A string or an array. A function that cuts one returns the same kind. An
 * item of a string is a UTF-16 code unit, as with `.length` and `.slice`.
 */
export type Sequence = string | readonly unknown[]

/**
 * The sequence of the same kind as `S`: a string for a string, an array of
 * `Item` for an array. When `S` can be either kind, no sequence matches.
 *
 * @example
 * type Text = SameKind<"@", unknown>
 * // => string
 *
 * type Ids = SameKind<number[], number>
 * // => readonly number[]
 */
export type SameKind<S, Item> = [S] extends [string]
  ? string
  : [S] extends [readonly unknown[]]
    ? readonly Item[]
    : never

/**
 * What a function that cuts a sequence `S` returns: a string for a string, and
 * an array of the same items for an array.
 *
 * @example
 * type Text = Cut<"abc">
 * // => string
 *
 * type Ids = Cut<readonly [1, 2, 3]>
 * // => (1 | 2 | 3)[]
 */
export type Cut<S> = 0 extends 1 & S
  ? any // eslint-disable-line @typescript-eslint/no-explicit-any -- an `any` input carries no kind, eg. a bare overloaded step in a pipe
  : S extends string
    ? string
    : S extends readonly (infer T)[]
      ? T[]
      : never

/**
 * The first item of a sequence `S`. A tuple that starts with an item gives
 * that item. A string, or an array that can be empty, gives `undefined` too.
 *
 * @example
 * type Tag = FirstItem<[string, ...string[]]>
 * // => string
 *
 * type Id = FirstItem<number[]>
 * // => number | undefined
 *
 * type Unit = FirstItem<string>
 * // => string | undefined
 */
export type FirstItem<S> = S extends readonly [infer H, ...unknown[]]
  ? H
  : S extends readonly [...(infer T)[], infer L]
    ? T | L
    : S extends readonly (infer T)[]
      ? T | undefined
      : S extends string
        ? string | undefined
        : never

/**
 * The last item of a sequence `S`. A tuple that ends with an item gives that
 * item. A string, or an array that can be empty, gives `undefined` too.
 *
 * @example
 * type Count = LastItem<[...string[], number]>
 * // => number
 *
 * type Id = LastItem<number[]>
 * // => number | undefined
 *
 * type Unit = LastItem<string>
 * // => string | undefined
 */
export type LastItem<S> = S extends readonly [...unknown[], infer L]
  ? L
  : S extends readonly [infer H, ...(infer T)[]]
    ? H | T
    : S extends readonly (infer T)[]
      ? T | undefined
      : S extends string
        ? string | undefined
        : never

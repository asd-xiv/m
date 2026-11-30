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

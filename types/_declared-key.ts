/**
 * The keys T declares by name, without the ones of its index signature. For a
 * union, only the keys that every member declares, as with `keyof`.
 *
 * @example
 * DeclaredKey<{ [key: string]: unknown; todoId: number }>
 * // => "todoId"
 *
 * DeclaredKey<Record<string, unknown>>
 * // => never
 */
export type DeclaredKey<T> = keyof {
  // An empty object has every key of an index signature, and lacks a declared
  // one
  // eslint-disable-next-line @typescript-eslint/no-generated-empty-object-type -- only an empty object tells the two apart
  [K in keyof T as Record<never, never> extends Record<K, 1> ? never : K]: 1
}

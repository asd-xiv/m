// The keys T declares by name. An empty object has every key of an index
// signature, and lacks a declared one
export type DeclaredKey<T> = keyof {
  // eslint-disable-next-line @typescript-eslint/no-generated-empty-object-type -- only an empty object tells the two apart
  [K in keyof T as Record<never, never> extends Record<K, 1> ? never : K]: 1
}

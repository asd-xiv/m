// Private to m: `index.ts` does not export it

/**
 * Resolve an intersection into one object type, so an editor lists its keys.
 *
 * @example
 * Simplify<{ a: number } & { b?: string }>
 * // => { a: number; b?: string }
 */
export type Simplify<T> =
  // While plain `{ [K in keyof T]: T[K] }` is enough, TypeScript shows a mapped
  // type by its alias, and a conditional type by what it resolves to.
  // For `Simplify<{ a: number } & { b: string }>`, an editor shows:
  //
  // - plain:       `Simplify<{ a: number } & { b: string }>`
  // - conditional: `{ a: number; b: string }`
  [T] extends [infer O] ? { [K in keyof O]: O[K] } : never

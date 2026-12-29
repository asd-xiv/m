import type { DeclaredKey } from "./_declared-key.ts"

// The declared keys of T that a list of type P can have. A `Record` declares no
// key.
//
// An item can be K in two ways:
// - its type is wider than K, eg. `string` or `string & { __brand: "Column" }`,
//   so `K & item` is not `never`
// - its type is narrower than K, eg. `Field.Password` of an enum, so it extends
//   K. On TypeScript 6 and 7.0, `"password" & Field.Password` is `never`
export type ListedKey<
  T,
  P extends readonly string[],
  K = DeclaredKey<T>,
> = K extends string | number
  ? [(`${K}` & P[number]) | Extract<P[number], `${K}`>] extends [never]
    ? never
    : K
  : never

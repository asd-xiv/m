import type { StringKeys } from "./_string-keys.ts"

// The list that `pick(keys, input)` and `omit(keys, input)` take. TypeScript
// checks it against the keys of T, so its error suggests the closest one. A list
// with an item typed `string` passes: its type does not say which keys to check.
//
// `P &` also checks the list against a P that the caller sets, so the result
// has no field its type leaves out
export type KeyList<T, P extends readonly string[]> = string extends P[number]
  ? P
  : P & readonly NoInfer<keyof StringKeys<T>>[]

import type { FirstItem, Sequence } from "../../types/array.ts"

import { type } from "../type/type.ts"

// One generic signature, no overloads: TypeScript types a function passed as a
// value from its one signature, eg. the `first` of
// `map([split("://"), first], urls)`. Of overloads it reads only the last
type FirstFn = <S extends Sequence>(input: S) => FirstItem<S>

/**
 * Get the first item of a string or an array.
 *
 * An item of a string is a UTF-16 code unit, as with `.length` and `.slice`. A
 * tuple that starts with an item, eg. `[string, ...string[]]`, is never empty,
 * so TypeScript types its first item without `undefined`.
 *
 * @param {readonly T[] | string} input - The source sequence
 *
 * @returns {T | string | undefined} The first item or undefined if empty
 *
 * @example
 * first([1, 2, 3])
 * // => 1
 *
 * first("xyz")
 * // => "x"
 *
 * first([])
 * // => undefined
 *
 * // In a pipe
 * pipe(
 *   filter(isSomething),
 *   first
 * )(items)
 *
 * // In an array of steps - get the scheme of each URL
 * map([split("://"), first], ["https://m.dev", "file:///tmp"])
 * // => ["https", "file"]
 *
 * @name first
 * @tag Array
 * @tag String
 * @alias head
 *
 * @see {@link last} to get the last item
 * @see {@link take} to take the first items, as a string or an array
 */
const first = ((input: unknown) => {
  if (!Array.isArray(input) && typeof input !== "string") {
    throw new TypeError(
      `@asd14/m/first: expected 'input' to be 'Array' or 'String', got '${type(input)}'`
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- guarded by the check above
  return input.length === 0 ? undefined : input[0]
}) as FirstFn

export { first, first as head }
export type { FirstFn }

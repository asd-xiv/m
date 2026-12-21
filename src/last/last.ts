import type { LastItem, Sequence } from "../../types/array.js"

import { type } from "../type/type.js"

// One generic signature, no overloads: TypeScript types a function passed as a
// value from its one signature, eg. the `last` of
// `map([split("/"), last], paths)`. Of overloads it reads only the last
type LastFn = <S extends Sequence>(input: S) => LastItem<S>

/**
 * Get the last item of a string or an array.
 *
 * An item of a string is a UTF-16 code unit, as with `.length` and `.slice`. A
 * tuple that ends with an item, eg. `[...string[], number]`, is never empty, so
 * TypeScript types its last item without `undefined`.
 *
 * @param {readonly T[] | string} input - The source sequence
 *
 * @returns {T | string | undefined} The last item or undefined if empty
 *
 * @example
 * last([1, 2, 3])
 * // => 3
 *
 * last("xyz")
 * // => "z"
 *
 * last([])
 * // => undefined
 *
 * // In a pipe
 * pipe(
 *   filter(isSomething),
 *   last
 * )(items)
 *
 * // In an array of steps - get the file name of each path
 * map([split("/"), last], ["src/first/first.ts", "README.md"])
 * // => ["first.ts", "README.md"]
 *
 * @name last
 * @tag Array
 * @tag String
 * @alias tail
 *
 * @see {@link first} to get the first item
 * @see {@link takeLast} to take the last items, as a string or an array
 */
const last = ((input: unknown) => {
  if (!Array.isArray(input) && typeof input !== "string") {
    throw new TypeError(
      `@asd14/m/last: expected 'input' to be 'Array' or 'String', got '${type(input)}'`
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return -- guarded by the check above
  return input.length === 0 ? undefined : input[input.length - 1]
}) as LastFn

export { last, last as tail }
export type { LastFn }

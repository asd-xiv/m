import type { Cut, Sequence } from "../../types/array.ts"

import { type } from "../type/type.ts"

type SplitInGroupsOfFn = {
  // Uncurried
  <S extends Sequence>(size: number, input: S): Cut<S>[]

  // Curried
  (size: number): <S extends Sequence>(input: S) => Cut<S>[]
}

const _splitInGroupsOf = (
  size: number,
  input: unknown
): (string | unknown[])[] => {
  if (typeof input !== "string" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/splitInGroupsOf: expected 'input' to be 'String' or 'Array', got '${type(input)}'`
    )
  }

  const result: (string | unknown[])[] = []
  const groupCount = Math.ceil(input.length / size)

  for (let i = 0; i < groupCount; ++i) {
    const startIndex = i * size
    const endIndex = (i + 1) * size

    result.push(input.slice(startIndex, endIndex))
  }

  return result
}

/**
 * Split a string or an array into groups of a given size. The last group may
 * contain fewer items if the length is not evenly divisible.
 *
 * `splitInGroupsOf` returns an array of strings for a string, and an array of
 * arrays for an array. An item of a string is a UTF-16 code unit, as with
 * `.length` and `.slice`, so `splitInGroupsOf` can cut an emoji in half.
 *
 * Input is never mutated - always returns a new array of new groups.
 *
 * @param {number} size - Maximum number of items per group (positive integer)
 * @param {string|Array} input - Source string or array to split
 *
 * @returns {Array} Array of groups, each a string or an array of at most `size` items
 *
 * @example
 * splitInGroupsOf(2, [1, 2, 3, 4])
 * // => [[1, 2], [3, 4]]
 *
 * splitInGroupsOf(2, "abcde")
 * // => ["ab", "cd", "e"]
 *
 * splitInGroupsOf(3)([1, 2, 3, 4, 5])
 * // => [[1, 2, 3], [4, 5]]
 *
 * // In a pipe - process items in batches
 * pipe(split(","), splitInGroupsOf(2), map(join("-")))("1,2,3,4")
 * // => ["1-2", "3-4"]
 *
 * // In a pipe - format a card number
 * pipe(trim, splitInGroupsOf(4), join(" "))(" 4242424242424242 ")
 * // => "4242 4242 4242 4242"
 *
 * @name splitInGroupsOf
 * @tag Array
 * @tag String
 *
 * @see {@link partition} to split in two groups, by a predicate
 */
const splitInGroupsOf = ((...params: unknown[]) => {
  const size = params[0] as number

  if (!Number.isInteger(size) || size <= 0) {
    throw new TypeError(
      `@asd14/m/splitInGroupsOf: expected 'size' to be 'PositiveInteger', got '${JSON.stringify(size)}'`
    )
  }

  // @signature (size, input)
  if (params.length >= 2) {
    return _splitInGroupsOf(size, params[1])
  }

  // @signature (size) => (input)
  return (input: unknown) => _splitInGroupsOf(size, input)
}) as SplitInGroupsOfFn

export { splitInGroupsOf }
export type { SplitInGroupsOfFn }

import type { Cut, Sequence } from "../../types/array.ts"

import { type } from "../type/type.ts"

type DropFn = {
  // Uncurried: drop `count` items from the start
  <S extends Sequence>(count: number, input: S): Cut<S>

  // Curried: return a generic function that applies `count`.
  // S is deferred to the call site of the returned function because a bare
  // number argument carries no type information to infer S from.
  (count: number): <S extends Sequence>(input: S) => Cut<S>
}

const _drop = (count: number, input: unknown): string | unknown[] => {
  if (typeof input !== "string" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/drop: expected 'input' to be 'String' or 'Array', got '${type(input)}'`
    )
  }

  return input.slice(count)
}

/**
 * Remove items from the start of a string or an array.
 *
 * `drop` returns a string for a string, and an array for an array. An item of a
 * string is a UTF-16 code unit, as with `.length` and `.slice`, so `drop` can
 * cut an emoji in half.
 *
 * Input is never mutated - always returns a new string or array.
 *
 * @param {number} count - Number of items, a non-negative integer
 * @param {string|Array} input - Source string or array
 *
 * @returns {string|Array} New string or array with items removed from the start
 *
 * @example
 * drop(2, [1, 2, 3])
 * // => [3]
 *
 * drop(2, "abc")
 * // => "c"
 *
 * drop(2)([1, 2, 3])
 * // => [3]
 *
 * type ToIdsAfterFirst = (input: { id: number }[]) => number[]
 *
 * const toIdsAfterFirst: ToIdsAfterFirst = pipe(drop(1), map(read("id")))
 *
 * toIdsAfterFirst([{ id: 1 }, { id: 2 }, { id: 3 }])
 * // => [2, 3]
 *
 * pipe(join(" "), drop(8))(["@throws", "{Error}"])
 * // => "{Error}"
 *
 * @name drop
 * @tag Array
 * @tag String
 *
 * @see {@link dropLast} to remove from the end
 * @see {@link take} to keep the start and remove the rest
 * @see {@link slice} to cut between two indices
 */
const drop = ((...params: unknown[]) => {
  const count = params[0]

  if (typeof count !== "number") {
    throw new TypeError(
      `@asd14/m/drop: expected 'count' to be 'Number', got '${type(count)}'`
    )
  }

  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError(
      `@asd14/m/drop: expected 'count' to be 'NonNegativeInteger', got '${String(count)}'`
    )
  }

  // @signature (count, input)
  if (params.length === 2) {
    return _drop(count, params[1])
  }

  // @signature (count) => (input)
  return (input: unknown) => _drop(count, input)
}) as DropFn

export { drop }
export type { DropFn }

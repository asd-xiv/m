import type { Cut, Sequence } from "../../types/array.js"

import { type } from "../type/type.js"

type DropFn = {
  // Uncurried: drop `count` items from the start
  <S extends Sequence>(count: number, input: S): Cut<S>

  // Curried: return a generic function that applies `count`.
  // S is deferred to the call site of the returned function because a bare
  // number argument carries no type information to infer S from.
  (count: number): <S extends Sequence>(input: S) => Cut<S>

  // Input-only shorthand: drop 1 item from the start. Last, so
  // `map(drop, inputs)` picks it
  <S extends Sequence>(input: S): Cut<S>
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
 * Remove items from the start of a string or an array. When called with only a
 * string or an array, removes the first item (count defaults to 1).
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
 * drop([1, 2, 3])
 * // => [2, 3]
 *
 * drop("abc")
 * // => "bc"
 *
 * drop(2, [1, 2, 3])
 * // => [3]
 *
 * drop(2, "abc")
 * // => "c"
 *
 * drop(2)([1, 2, 3])
 * // => [3]
 *
 * pipe(drop(1), map(read("id")))([{ id: 1 }, { id: 2 }, { id: 3 }])
 * // => [2, 3]
 *
 * pipe(join(" "), drop(8))(["@throws", "{Error}"])
 * // => "{Error}"
 *
 * @name drop
 * @tag Array
 *
 * @see {@link dropLast} to remove from the end
 * @see {@link take} to keep the start and remove the rest
 * @see {@link slice} to cut between two indices
 */
const drop = ((...params: unknown[]) => {
  // @signature (input)
  // A string is the input only when alone. Before an input it is a wrong
  // `count`, eg. drop("2", [1, 2, 3])
  if (
    Array.isArray(params[0]) ||
    (typeof params[0] === "string" && params.length === 1)
  ) {
    return _drop(1, params[0])
  }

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

import type { Cut, Sequence } from "../../types/array.js"

import { type } from "../type/type.js"

type TakeFn = {
  // Uncurried: take `count` items from the start
  <S extends Sequence>(count: number, input: S): Cut<S>

  // Curried: return a generic function that applies `count`.
  // S is deferred to the call site of the returned function because a bare
  // number argument carries no type information to infer S from.
  (count: number): <S extends Sequence>(input: S) => Cut<S>

  // Input-only shorthand: take 1 item from the start. Last, so
  // `map(take, inputs)` picks it
  <S extends Sequence>(input: S): Cut<S>
}

const _take = (count: number, input: unknown): string | unknown[] => {
  if (typeof input !== "string" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/take: expected 'input' to be 'String' or 'Array', got '${type(input)}'`
    )
  }

  return input.slice(0, count)
}

/**
 * Take items from the start of a string or an array. When called with only a
 * string or an array, takes the first item (count defaults to 1).
 *
 * `take` returns a string for a string, and an array for an array. An item of a
 * string is a UTF-16 code unit, as with `.length` and `.slice`, so `take` can
 * cut an emoji in half.
 *
 * Input is never mutated - always returns a new string or array.
 *
 * @param {number} count - Number of items, a non-negative integer
 * @param {string|Array} input - Source string or array
 *
 * @returns {string|Array} New string or array with the first `count` items
 *
 * @example
 * take([1, 2, 3])
 * // => [1]
 *
 * take("abc")
 * // => "a"
 *
 * take(2, [1, 2, 3])
 * // => [1, 2]
 *
 * take(2, "abc")
 * // => "ab"
 *
 * take(2)([1, 2, 3])
 * // => [1, 2]
 *
 * pipe(take(2), map(read("id")))([{ id: 1 }, { id: 2 }, { id: 3 }])
 * // => [1, 2]
 *
 * pipe(join(" "), take(7))(["@throws", "{Error}"])
 * // => "@throws"
 *
 * // An emoji is two code units
 * take(1, "👍")
 * // => "\uD83D"
 *
 * @name take
 * @tag Array
 *
 * @see {@link first} to get the first item on its own
 * @see {@link takeLast} to take from the end
 * @see {@link slice} to cut between two indices
 */
const take = ((...params: unknown[]) => {
  // @signature (input)
  // A string is the input only when alone. Before an input it is a wrong
  // `count`, eg. take("2", [1, 2, 3])
  if (
    Array.isArray(params[0]) ||
    (typeof params[0] === "string" && params.length === 1)
  ) {
    return _take(1, params[0])
  }

  const count = params[0]

  if (typeof count !== "number") {
    throw new TypeError(
      `@asd14/m/take: expected 'count' to be 'Number', got '${type(count)}'`
    )
  }

  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError(
      `@asd14/m/take: expected 'count' to be 'NonNegativeInteger', got '${String(count)}'`
    )
  }

  // @signature (count, input)
  if (params.length === 2) {
    return _take(count, params[1])
  }

  // @signature (count) => (input)
  return (input: unknown) => _take(count, input)
}) as TakeFn

export { take }
export type { TakeFn }

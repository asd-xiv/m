import type { Cut, Sequence } from "../../../types/array.js"

import { type } from "../../type/type.js"

type DropLastFn = {
  // Uncurried: drop `count` items from the end
  <S extends Sequence>(count: number, input: S): Cut<S>

  // Curried: return a generic function that drops `count` items.
  // S is deferred to the call site of the returned function because a bare
  // number argument carries no type information to infer S from.
  (count: number): <S extends Sequence>(input: S) => Cut<S>

  // Input-only shorthand: drop 1 item from the end. Last, so
  // `map(dropLast, inputs)` picks it
  <S extends Sequence>(input: S): Cut<S>
}

const _dropLast = (count: number, input: unknown): string | unknown[] => {
  if (typeof input !== "string" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/dropLast: expected 'input' to be 'String' or 'Array', got '${type(input)}'`
    )
  }

  return input.slice(0, Math.max(input.length - count, 0))
}

/**
 * Remove items from the end of a string or an array. When called with only a
 * string or an array, removes the last item (count defaults to 1).
 *
 * `dropLast` returns a string for a string, and an array for an array. An item
 * of a string is a UTF-16 code unit, as with `.length` and `.slice`, so
 * `dropLast` can cut an emoji in half.
 *
 * Input is never mutated - always returns a new string or array.
 *
 * @param {number} count - Number of items to remove, a non-negative integer
 * @param {string|Array} input - Source string or array
 *
 * @returns {string|Array} New string or array with items removed from the end
 *
 * @example
 * dropLast([1, 2, 3])
 * // => [1, 2]
 *
 * dropLast("abc")
 * // => "ab"
 *
 * dropLast(2, [1, 2, 3])
 * // => [1]
 *
 * dropLast(2, "abc")
 * // => "a"
 *
 * dropLast(2)([1, 2, 3])
 * // => [1]
 *
 * pipe(dropLast(2), map(read("id")))([{ id: 1 }, { id: 2 }, { id: 3 }])
 * // => [1]
 *
 * pipe(join(" "), dropLast(8))(["@throws", "{Error}"])
 * // => "@throws"
 *
 * @name dropLast
 * @tag Array
 *
 * @see {@link last} to get the last item on its own
 * @see {@link drop} to remove from the start
 * @see {@link slice} to cut between two indices
 */
const dropLast = ((...params: unknown[]) => {
  // @signature (input)
  // A string is the input only when alone. Before an input it is a wrong
  // `count`, eg. dropLast("2", [1, 2, 3])
  if (
    Array.isArray(params[0]) ||
    (typeof params[0] === "string" && params.length === 1)
  ) {
    return _dropLast(1, params[0])
  }

  const count = params[0]

  if (typeof count !== "number") {
    throw new TypeError(
      `@asd14/m/dropLast: expected 'count' to be 'Number', got '${type(count)}'`
    )
  }

  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError(
      `@asd14/m/dropLast: expected 'count' to be 'NonNegativeInteger', got '${String(count)}'`
    )
  }

  // @signature (count, input)
  if (params.length === 2) {
    return _dropLast(count, params[1])
  }

  // @signature (count) => (input)
  return (input: unknown) => _dropLast(count, input)
}) as DropLastFn

export { dropLast }
export type { DropLastFn }

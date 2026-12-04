import type { Cut, Sequence } from "../../../types/array.js"

import { type } from "../../type/type.js"

type TakeLastFn = {
  // Uncurried: take `count` items from the end
  <S extends Sequence>(count: number, input: S): Cut<S>

  // Curried: return a generic function that applies `count`.
  // S is deferred to the call site of the returned function because a bare
  // number argument carries no type information to infer S from.
  (count: number): <S extends Sequence>(input: S) => Cut<S>

  // Input-only shorthand: take 1 item from the end. Last, so
  // `map(takeLast, inputs)` picks it
  <S extends Sequence>(input: S): Cut<S>
}

const _takeLast = (count: number, input: unknown): string | unknown[] => {
  if (typeof input !== "string" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/takeLast: expected 'input' to be 'String' or 'Array', got '${type(input)}'`
    )
  }

  return input.slice(Math.max(input.length - count, 0))
}

/**
 * Take items from the end of a string or an array. When called with only a
 * string or an array, takes the last item (count defaults to 1).
 *
 * `takeLast` returns a string for a string, and an array for an array. An item
 * of a string is a UTF-16 code unit, as with `.length` and `.slice`, so
 * `takeLast` can cut an emoji in half.
 *
 * Input is never mutated - always returns a new string or array.
 *
 * @param {number} count - Number of items, a non-negative integer
 * @param {string|Array} input - Source string or array
 *
 * @returns {string|Array} New string or array with the last `count` items
 *
 * @example
 * takeLast([1, 2, 3])
 * // => [3]
 *
 * takeLast("abc")
 * // => "c"
 *
 * takeLast(2, [1, 2, 3])
 * // => [2, 3]
 *
 * takeLast(2, "abc")
 * // => "bc"
 *
 * takeLast(2)([1, 2, 3])
 * // => [2, 3]
 *
 * pipe(takeLast(2), map(read("id")))([{ id: 1 }, { id: 2 }, { id: 3 }])
 * // => [2, 3]
 *
 * pipe(join(" "), takeLast(7))(["@throws", "{Error}"])
 * // => "{Error}"
 *
 * @name takeLast
 * @tag Array
 *
 * @see {@link last} to get the last item on its own
 * @see {@link take} to take from the start
 * @see {@link slice} to cut between two indices
 */
const takeLast = ((...params: unknown[]) => {
  // @signature (input)
  // A string is the input only when alone. Before an input it is a wrong
  // `count`, eg. takeLast("2", [1, 2, 3])
  if (
    Array.isArray(params[0]) ||
    (typeof params[0] === "string" && params.length === 1)
  ) {
    return _takeLast(1, params[0])
  }

  const count = params[0]

  if (typeof count !== "number") {
    throw new TypeError(
      `@asd14/m/takeLast: expected 'count' to be 'Number', got '${type(count)}'`
    )
  }

  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError(
      `@asd14/m/takeLast: expected 'count' to be 'NonNegativeInteger', got '${String(count)}'`
    )
  }

  // @signature (count, input)
  if (params.length === 2) {
    return _takeLast(count, params[1])
  }

  // @signature (count) => (input)
  return (input: unknown) => _takeLast(count, input)
}) as TakeLastFn

export { takeLast }
export type { TakeLastFn }

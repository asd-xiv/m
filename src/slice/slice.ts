import type { Cut, Sequence } from "../../types/array.ts"

import { type } from "../type/type.ts"

type SliceFn = {
  // Uncurried: cut the items from index `from` up to index `to`
  <S extends Sequence>(from: number, to: number, input: S): Cut<S>

  // Curried: return a generic function that applies `from` and `to`.
  // S is deferred to the call site of the returned function because two
  // numbers carry no type information to infer S from.
  (from: number, to: number): <S extends Sequence>(input: S) => Cut<S>
}

type GuardIndexFn = (
  value: unknown,
  options: { name: "from" | "to" }
) => asserts value is number

const _guardIndex: GuardIndexFn = (value, { name }) => {
  if (typeof value !== "number") {
    throw new TypeError(
      `@asd14/m/slice: expected '${name}' to be 'Number', got '${type(value)}'`
    )
  }

  // An index counts items, so a fraction or NaN throws. -Infinity is the
  // start and Infinity is the end, whatever the length
  if (!Number.isInteger(value) && Math.abs(value) !== Infinity) {
    throw new TypeError(
      `@asd14/m/slice: expected '${name}' to be 'Integer' or 'Infinity', got '${String(value)}'`
    )
  }
}

const _slice = (
  from: number,
  to: number,
  input: unknown
): string | unknown[] => {
  if (typeof input !== "string" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/slice: expected 'input' to be 'String' or 'Array', got '${type(input)}'`
    )
  }

  return input.slice(from, to)
}

/**
 * Cut the items of a string or an array between two indices.
 *
 * `slice` keeps the items from index `from` up to index `to`, and leaves out
 * the item at `to`. A negative index counts from the end, as in
 * `Array.prototype.slice`. Pass `Infinity` as `to` to cut up to the end.
 *
 * `slice` returns a string for a string, and an array for an array. An item of
 * a string is a UTF-16 code unit, as with `.length` and `.slice`, so `slice`
 * can cut an emoji in half.
 *
 * Input is never mutated - always returns a new string or array.
 *
 * @param {number} from - Index of the first item to keep, an integer or an infinity
 * @param {number} to - Index of the first item to leave out, an integer or an infinity
 * @param {string|Array} input - Source string or array
 *
 * @returns {string|Array} New string or array with the items between the two indices
 *
 * @throws {TypeError} When `to` is missing, eg. `slice(1)`, because the step
 * needs both indices
 *
 * @example
 * slice(1, 3, "abcd")
 * // => "bc"
 *
 * slice(1, 3, [1, 2, 3, 4])
 * // => [2, 3]
 *
 * // A negative index counts from the end
 * slice(-2, Infinity, "abcd")
 * // => "cd"
 *
 * slice(1, 3)("abcd")
 * // => "bc"
 *
 * // As a step - read the year of each date
 * map(slice(0, 4), ["2026-12-03", "2025-01-15"])
 * // => ["2026", "2025"]
 *
 * // In a pipe - keep the major and the minor of a version
 * pipe(split("."), slice(0, 2), join("."))("12.1.0")
 * // => "12.1"
 *
 * @name slice
 * @tag Array
 * @tag String
 *
 * @see {@link take} to cut a count of items from the start
 * @see {@link takeLast} to cut a count of items from the end
 * @see {@link drop} to remove a count of items from the start
 * @see {@link dropLast} to remove a count of items from the end
 */
const slice = ((...params: unknown[]) => {
  const from = params[0]
  const to = params[1]

  _guardIndex(from, { name: "from" })
  _guardIndex(to, { name: "to" })

  // @signature (from, to) => (input)
  if (params.length === 2) {
    return (input: unknown) => _slice(from, to, input)
  }

  // @signature (from, to, input)
  return _slice(from, to, params[2])
}) as SliceFn

export { slice }
export type { SliceFn }

import type { AnyMorphism } from "../../types/function.js"
import type {
  PipeMorphisms2,
  PipeMorphisms3,
  PipeMorphisms4,
  PipeMorphisms5,
  PipeMorphisms6,
  PipeMorphisms7,
  PipeMorphisms8,
  PipeMorphisms9,
  PipeMorphisms10,
} from "../pipe/pipe.js"
import { type } from "../type/type.js"
import { _setOwn } from "#self/_utils/set-own.ts"
import { _toFunction } from "#self/_utils/to-function.ts"

type IndexByFn = {
  // Pipe arrays, the last function returns the key
  <T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>(
    fns: PipeMorphisms10<
      T1,
      T2,
      T3,
      T4,
      T5,
      T6,
      T7,
      T8,
      T9,
      T10,
      string | number
    >,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>(
    fns: PipeMorphisms10<
      T1,
      T2,
      T3,
      T4,
      T5,
      T6,
      T7,
      T8,
      T9,
      T10,
      string | number
    >
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3, T4, T5, T6, T7, T8, T9>(
    fns: PipeMorphisms9<T1, T2, T3, T4, T5, T6, T7, T8, T9, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4, T5, T6, T7, T8, T9>(
    fns: PipeMorphisms9<T1, T2, T3, T4, T5, T6, T7, T8, T9, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3, T4, T5, T6, T7, T8>(
    fns: PipeMorphisms8<T1, T2, T3, T4, T5, T6, T7, T8, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4, T5, T6, T7, T8>(
    fns: PipeMorphisms8<T1, T2, T3, T4, T5, T6, T7, T8, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3, T4, T5, T6, T7>(
    fns: PipeMorphisms7<T1, T2, T3, T4, T5, T6, T7, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4, T5, T6, T7>(
    fns: PipeMorphisms7<T1, T2, T3, T4, T5, T6, T7, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3, T4, T5, T6>(
    fns: PipeMorphisms6<T1, T2, T3, T4, T5, T6, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4, T5, T6>(
    fns: PipeMorphisms6<T1, T2, T3, T4, T5, T6, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3, T4, T5>(
    fns: PipeMorphisms5<T1, T2, T3, T4, T5, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4, T5>(
    fns: PipeMorphisms5<T1, T2, T3, T4, T5, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3, T4>(
    fns: PipeMorphisms4<T1, T2, T3, T4, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3, T4>(
    fns: PipeMorphisms4<T1, T2, T3, T4, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2, T3>(
    fns: PipeMorphisms3<T1, T2, T3, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2, T3>(
    fns: PipeMorphisms3<T1, T2, T3, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T1, T2>(
    fns: PipeMorphisms2<T1, T2, string | number>,
    input: readonly T1[]
  ): Record<string, T1>
  <T1, T2>(
    fns: PipeMorphisms2<T1, T2, string | number>
  ): (input: readonly T1[]) => Record<string, T1>

  <T>(fn: (item: T) => string | number, input: readonly T[]): Record<string, T>
  <T>(
    fn: (item: T) => string | number
  ): (input: readonly T[]) => Record<string, T>
}

const _indexBy = (fn: AnyMorphism, input: unknown): Record<string, unknown> => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/indexBy: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  const result: Record<string, unknown> = {}

  for (let i = 0, length = input.length; i < length; i++) {
    const item: unknown = input[i]
    const key: unknown = fn(item)

    // The types allow a string or a number. Anything else would turn into a
    // string that can match another item's key, eg. ["admin"] into "admin"
    if (typeof key !== "string" && typeof key !== "number") {
      throw new TypeError(
        `@asd14/m/indexBy: expected 'fn(input[${i}])' to be 'String' or 'Number', got '${type(key)}'`
      )
    }

    _setOwn(result, String(key), item)
  }

  return result
}

/**
 * Index the items of an array by the key a function returns for each. Returns
 * an object where each key holds one item. The function returns a string or a
 * number, and the key is its string form.
 *
 * On a duplicate key the last item wins.
 *
 * Only own keys count, so `"constructor"`, `"toString"` and `"__proto__"` work
 * as keys.
 *
 * Input is never mutated - always returns a new object.
 *
 * @param {Function|Array} fn - `(item) => key`, or a pipe array of functions
 * @param {Array} [input] - Array to index
 *
 * @returns {Object} Object of items, one for each key
 *
 * @throws {TypeError} When `fn` returns neither a string nor a number, eg.
 * `expected 'fn(input[1])' to be 'String' or 'Number', got 'Array'`
 *
 * @example
 * indexBy(user => user.id, [
 *   { id: 1, name: "alice" },
 *   { id: 2, name: "bob" }
 * ])
 * // => { 1: { id: 1, name: "alice" }, 2: { id: 2, name: "bob" } }
 *
 * // The last item wins on a duplicate key
 * indexBy(user => user.role)([
 *   { name: "alice", role: "admin" },
 *   { name: "carol", role: "admin" }
 * ])
 * // => { admin: { name: "carol", role: "admin" } }
 *
 * // A pipe array builds the key in steps
 * indexBy([read("name"), name => name.toUpperCase()], users)
 * // => { ALICE: {...}, BOB: {...} }
 *
 * // In a pipe - list the keys
 * type ToRemainders = (input: number[]) => string[]
 *
 * const toRemainders: ToRemainders = pipe(
 *   indexBy(n => n % 3),
 *   keys
 * )
 *
 * toRemainders([1, 2, 3, 4, 5])
 * // => ["0", "1", "2"]
 *
 * @name indexBy
 * @tag Array
 *
 * @see {@link groupBy}
 */
const indexBy = ((...params: unknown[]) => {
  const fn = _toFunction(params[0], { fnName: "indexBy", paramName: "fn" })

  // @signature (fn) => (input)
  if (params.length === 1) {
    return (input: unknown) => _indexBy(fn, input)
  }

  // @signature (fn, input)
  return _indexBy(fn, params[1])
}) as IndexByFn

export { indexBy }
export type { IndexByFn }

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

type GroupByFn = {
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
  ): Record<string, T1[]>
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
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3, T4, T5, T6, T7, T8, T9>(
    fns: PipeMorphisms9<T1, T2, T3, T4, T5, T6, T7, T8, T9, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3, T4, T5, T6, T7, T8, T9>(
    fns: PipeMorphisms9<T1, T2, T3, T4, T5, T6, T7, T8, T9, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3, T4, T5, T6, T7, T8>(
    fns: PipeMorphisms8<T1, T2, T3, T4, T5, T6, T7, T8, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3, T4, T5, T6, T7, T8>(
    fns: PipeMorphisms8<T1, T2, T3, T4, T5, T6, T7, T8, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3, T4, T5, T6, T7>(
    fns: PipeMorphisms7<T1, T2, T3, T4, T5, T6, T7, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3, T4, T5, T6, T7>(
    fns: PipeMorphisms7<T1, T2, T3, T4, T5, T6, T7, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3, T4, T5, T6>(
    fns: PipeMorphisms6<T1, T2, T3, T4, T5, T6, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3, T4, T5, T6>(
    fns: PipeMorphisms6<T1, T2, T3, T4, T5, T6, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3, T4, T5>(
    fns: PipeMorphisms5<T1, T2, T3, T4, T5, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3, T4, T5>(
    fns: PipeMorphisms5<T1, T2, T3, T4, T5, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3, T4>(
    fns: PipeMorphisms4<T1, T2, T3, T4, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3, T4>(
    fns: PipeMorphisms4<T1, T2, T3, T4, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2, T3>(
    fns: PipeMorphisms3<T1, T2, T3, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2, T3>(
    fns: PipeMorphisms3<T1, T2, T3, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T1, T2>(
    fns: PipeMorphisms2<T1, T2, string | number>,
    input: readonly T1[]
  ): Record<string, T1[]>
  <T1, T2>(
    fns: PipeMorphisms2<T1, T2, string | number>
  ): (input: readonly T1[]) => Record<string, T1[]>

  <T>(
    fn: (item: T) => string | number,
    input: readonly T[]
  ): Record<string, T[]>
  <T>(
    fn: (item: T) => string | number
  ): (input: readonly T[]) => Record<string, T[]>
}

const _groupBy = (
  fn: AnyMorphism,
  input: unknown
): Record<string, unknown[]> => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/groupBy: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  const result: Record<string, unknown[]> = {}

  for (let i = 0, length = input.length; i < length; i++) {
    const item: unknown = input[i]
    const rawKey: unknown = fn(item)

    // The types allow a string or a number. Anything else would turn into a
    // string that can match another item's key, eg. ["admin"] into "admin"
    if (typeof rawKey !== "string" && typeof rawKey !== "number") {
      throw new TypeError(
        `@asd14/m/groupBy: expected 'fn(input[${i}])' to be 'String' or 'Number', got '${type(rawKey)}'`
      )
    }

    const key = String(rawKey)

    if (Object.hasOwn(result, key)) {
      result[key]!.push(item)
    } else {
      _setOwn(result, key, [item])
    }
  }

  return result
}

/**
 * Group the items of an array by the key a function returns for each. Returns
 * an object where each key holds the array of its items, in input order. The
 * function returns a string or a number, and the key is its string form.
 *
 * Only own keys count, so `"constructor"`, `"toString"` and `"__proto__"` work
 * as group keys.
 *
 * Input is never mutated - always returns a new object of new arrays.
 *
 * @param {Function|Array} fn - `(item) => key`, or a pipe array of functions
 * @param {Array} [input] - Array to group
 *
 * @returns {Object} Object of arrays, one for each key
 *
 * @throws {TypeError} When `fn` returns neither a string nor a number, eg.
 * `expected 'fn(input[1])' to be 'String' or 'Number', got 'Undefined'`
 *
 * @example
 * groupBy(user => user.role, [
 *   { name: "alice", role: "admin" },
 *   { name: "bob", role: "user" },
 *   { name: "carol", role: "admin" }
 * ])
 * // => {
 * //   admin: [{ name: "alice", role: "admin" }, { name: "carol", role: "admin" }],
 * //   user: [{ name: "bob", role: "user" }]
 * // }
 *
 * groupBy(n => n % 2 === 0 ? "even" : "odd")([1, 2, 3, 4, 5])
 * // => { odd: [1, 3, 5], even: [2, 4] }
 *
 * groupBy(read("level"), [{ level: 1 }, { level: 2 }, { level: 1 }])
 * // => { "1": [{ level: 1 }, { level: 1 }], "2": [{ level: 2 }] }
 *
 * // A String step turns any key into a string. To split by a boolean,
 * // `partition(read("active"))` is the intended tool: it returns both
 * // groups as a pair
 * groupBy([read("active"), String], [{ active: true }, { active: false }])
 * // => { true: [{ active: true }], false: [{ active: false }] }
 *
 * // A pipe array builds the key in steps
 * groupBy([read("role"), role => role.toUpperCase()], users)
 * // => { ADMIN: [...], USER: [...] }
 *
 * // In a pipe - list the groups
 * type ToGroupNames = (input: number[]) => string[]
 *
 * const toGroupNames: ToGroupNames = pipe(
 *   groupBy(n => n % 2 === 0 ? "even" : "odd"),
 *   keys
 * )
 *
 * toGroupNames([1, 2, 3, 4, 5])
 * // => ["odd", "even"]
 *
 * @name groupBy
 * @tag Array
 *
 * @see {@link partition}
 * @see {@link distinctBy}
 */
const groupBy = ((...params: unknown[]) => {
  const fn = _toFunction(params[0], { fnName: "groupBy", paramName: "fn" })

  // @signature (fn) => (input)
  if (params.length === 1) {
    return (input: unknown) => _groupBy(fn, input)
  }

  // @signature (fn, input)
  return _groupBy(fn, params[1])
}) as GroupByFn

export { groupBy }
export type { GroupByFn }

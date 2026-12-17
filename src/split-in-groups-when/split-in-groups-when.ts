import type { AnyMorphism, UnaryPredicate } from "../../types/function.js"
import type {
  PipePredicates1,
  PipePredicates2,
  PipePredicates3,
  PipePredicates4,
  PipePredicates5,
  PipePredicates6,
  PipePredicates7,
  PipePredicates8,
  PipePredicates9,
  PipePredicates10,
} from "../pipe/pipe.js"

import { type } from "../type/type.js"
import { _toFunction } from "#self/_utils/to-function.ts"

type SplitInGroupsWhenFn = {
  // Predicate pipe overloads (most specific first, least common)
  <T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>(
    fns: PipePredicates10<T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>(
    fns: PipePredicates10<T1, T2, T3, T4, T5, T6, T7, T8, T9, T10>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3, T4, T5, T6, T7, T8, T9>(
    fns: PipePredicates9<T1, T2, T3, T4, T5, T6, T7, T8, T9>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4, T5, T6, T7, T8, T9>(
    fns: PipePredicates9<T1, T2, T3, T4, T5, T6, T7, T8, T9>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3, T4, T5, T6, T7, T8>(
    fns: PipePredicates8<T1, T2, T3, T4, T5, T6, T7, T8>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4, T5, T6, T7, T8>(
    fns: PipePredicates8<T1, T2, T3, T4, T5, T6, T7, T8>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3, T4, T5, T6, T7>(
    fns: PipePredicates7<T1, T2, T3, T4, T5, T6, T7>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4, T5, T6, T7>(
    fns: PipePredicates7<T1, T2, T3, T4, T5, T6, T7>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3, T4, T5, T6>(
    fns: PipePredicates6<T1, T2, T3, T4, T5, T6>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4, T5, T6>(
    fns: PipePredicates6<T1, T2, T3, T4, T5, T6>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3, T4, T5>(
    fns: PipePredicates5<T1, T2, T3, T4, T5>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4, T5>(
    fns: PipePredicates5<T1, T2, T3, T4, T5>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3, T4>(
    fns: PipePredicates4<T1, T2, T3, T4>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3, T4>(
    fns: PipePredicates4<T1, T2, T3, T4>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2, T3>(
    fns: PipePredicates3<T1, T2, T3>,
    input: readonly T1[]
  ): [T1, ...T1[]][]
  <T1, T2, T3>(
    fns: PipePredicates3<T1, T2, T3>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T1, T2>(fns: PipePredicates2<T1, T2>, input: readonly T1[]): [T1, ...T1[]][]
  <T1, T2>(
    fns: PipePredicates2<T1, T2>
  ): (input: readonly T1[]) => [T1, ...T1[]][]

  <T>(fns: PipePredicates1<T>, input: readonly T[]): [T, ...T[]][]
  <T>(fns: PipePredicates1<T>): (input: readonly T[]) => [T, ...T[]][]

  // Single predicate (most common, last so error messages reference this)
  <T>(fn: UnaryPredicate<T>, input: readonly T[]): [T, ...T[]][]
  <T>(fn: UnaryPredicate<T>): (input: readonly T[]) => [T, ...T[]][]
}

const _splitInGroupsWhen = (fn: AnyMorphism, input: unknown): unknown[][] => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/splitInGroupsWhen: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  const groups: unknown[][] = []
  let group: unknown[] = []

  for (let i = 0, length = input.length; i < length; i++) {
    const item: unknown = input[i]

    // An item that passes opens a group. The first item opens the first group
    // even when it does not pass, so no group is empty. `fn` runs before the
    // index check, so it sees every item
    if (fn(item) === true || i === 0) {
      group = []
      groups.push(group)
    }

    group.push(item)
  }

  return groups
}

/**
 * Split a list into groups, and start a new group at each item that passes
 * the predicate. That item opens its group.
 *
 * Items before the first match form the first group. A match on the first
 * item opens the first group, with no empty group before it, so every group
 * holds at least one item. `flatten(1)` of the result is the input.
 *
 * A predicate passes only when it returns `true`. It gets only the item.
 *
 * Input is never mutated - always returns a new array of new arrays.
 *
 * @param {Function|Array} fn - Predicate function or pipe array
 * @param {Array} input - Array to split
 *
 * @returns {Array[]} New array of groups, each with at least one item
 *
 * @example
 * splitInGroupsWhen(line => line.startsWith("@"), [
 *   "A hook.",
 *   "@throws {Error} When the key",
 *   "  is bound twice",
 *   "@example",
 *   "useThing()",
 * ])
 * // => [
 * //   ["A hook."],
 * //   ["@throws {Error} When the key", "  is bound twice"],
 * //   ["@example", "useThing()"],
 * // ]
 *
 * // A match on the first item opens the first group
 * splitInGroupsWhen(n => n % 2 !== 0, [1, 2, 3, 4])
 * // => [[1, 2], [3, 4]]
 *
 * splitInGroupsWhen(
 *   [read("kind"), isEqual("h1")],
 *   [{ kind: "h1" }, { kind: "p" }, { kind: "h1" }]
 * )
 * // => [[{ kind: "h1" }, { kind: "p" }], [{ kind: "h1" }]]
 *
 * // In a pipe - one string per Markdown section
 * pipe(
 *   splitInGroupsWhen((line: string) => line.startsWith("#")),
 *   map(join("\n"))
 * )(["# Install", "npm i", "# Test", "npm test"])
 * // => ["# Install\nnpm i", "# Test\nnpm test"]
 *
 * @name splitInGroupsWhen
 * @tag Array
 *
 * @see {@link splitInGroupsOf} to split into groups of a given size
 */
const splitInGroupsWhen = ((...params: unknown[]) => {
  const fn = _toFunction(params[0], {
    fnName: "splitInGroupsWhen",
    paramName: "fn",
  })

  // @signature (fn) => (input)
  if (params.length === 1) {
    return (input: unknown) => _splitInGroupsWhen(fn, input)
  }

  // @signature (fn, input)
  return _splitInGroupsWhen(fn, params[1])
}) as SplitInGroupsWhenFn

export { splitInGroupsWhen }
export type { SplitInGroupsWhenFn }

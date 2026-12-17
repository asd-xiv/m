import type { PredicatePipe, UnaryPredicate } from "../../types/function.js"

import { type } from "../type/type.js"
import { _toFunction } from "#self/_utils/to-function.ts"

// The members of T that a generic type guard F narrows to `never`, checked one
// member at a time, because a type cannot call a generic function type
type GuardExcluded<T, F> = T extends unknown
  ? F extends (input: T) => input is never
    ? T
    : never
  : never

type NotFn = {
  // A generic type guard, eg. `isSomething`, gives the generic type guard of
  // the members it excludes. Typed by F, not by T and S: TypeScript would give
  // the result free type parameters, which no conditional type, eg. one in
  // `isMatch`, can resolve
  <F extends <T>(input: T) => input is T>(
    input: F
  ): <T>(input: T) => input is GuardExcluded<T, F>

  // A type guard gives the opposite type guard
  <T, S extends T>(
    input: (input: T) => input is S
  ): (input: T) => input is Exclude<T, S>

  // A predicate, or a pipe array ending in one, gives the opposite predicate
  <T>(input: UnaryPredicate<T> | PredicatePipe<T>): UnaryPredicate<T>

  // A boolean gives its opposite. Last, because TypeScript reads a function
  // passed as a value by its last overload: a bare `not`, eg. the last step of
  // a pipe array, takes a boolean
  (input: boolean): boolean
}

/**
 * Flip a boolean, or the result of a predicate: `not(true)` is `false`, and
 * `not(isSomething)` passes what `isSomething` fails.
 *
 * Takes a boolean, a predicate, or a pipe array ending in a predicate. A
 * predicate must return a boolean, so `not` never reads a truthy value as
 * `true`. The opposite of a type guard is a type guard: `not(isSomething)`
 * narrows as `isNothing` does.
 *
 * @param {boolean|Function|Array} input - Boolean, predicate or pipe array
 *
 * @returns {boolean|Function} The opposite boolean, or the opposite predicate
 *
 * @throws {TypeError} When the input is not a boolean, a function or a pipe
 * array, or when the predicate returns something other than a boolean
 *
 * @example
 * not(true)
 * // => false
 *
 * filter(not(isSomething), [1, null, 2])
 * // => [null]
 *
 * const todos = [
 *   { id: 1, status: "done" },
 *   { id: 2, status: "open" },
 * ]
 *
 * filterWith({ status: not(isEqual("done")) }, todos)
 * // => [{ id: 2, status: "open" }]
 *
 * // The last step of a pipe array
 * filterWith({ status: [isEqual("done"), not] }, todos)
 * // => [{ id: 2, status: "open" }]
 *
 * map(not, [true, false])
 * // => [false, true]
 *
 * @name not
 * @tag Function
 *
 * @see {@link isNothing}
 * @see {@link isFalse}
 */
const not = ((input: unknown) => {
  if (typeof input === "boolean") {
    return !input
  }

  if (typeof input !== "function" && !Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/not: expected 'input' to be 'Boolean', 'Function' or 'Array', got '${type(input)}'`
    )
  }

  const fn = _toFunction(input, { fnName: "not", paramName: "input" })

  return (value: unknown): boolean => {
    const result: unknown = fn(value)

    if (typeof result !== "boolean") {
      throw new TypeError(
        `@asd14/m/not: expected 'input(value)' to be 'Boolean', got '${type(result)}'`
      )
    }

    return !result
  }
}) as NotFn

export { not }
export type { NotFn }

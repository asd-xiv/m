import type {
  AnyMorphism,
  UnaryMorphism,
  UnaryPredicate,
} from "../../types/function.ts"

import { type } from "../type/type.ts"
import { _pipe } from "#self/_utils/pipe.ts"

// -- Reusable pipe tuple types ------------------------------------------------

/**
 * Morphism tuples where each function's output feeds the next function's input.
 * Used by `map` and other functions that compose transformation chains.
 */
type PipeMorphisms1<T1, T2> = [UnaryMorphism<T1, T2>]
type PipeMorphisms2<T1, T2, T3> = [UnaryMorphism<T1, T2>, UnaryMorphism<T2, T3>]
type PipeMorphisms3<T1, T2, T3, T4> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
]
type PipeMorphisms4<T1, T2, T3, T4, T5> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
]
type PipeMorphisms5<T1, T2, T3, T4, T5, T6> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
]
type PipeMorphisms6<T1, T2, T3, T4, T5, T6, T7> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
]
type PipeMorphisms7<T1, T2, T3, T4, T5, T6, T7, T8> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
]
type PipeMorphisms8<T1, T2, T3, T4, T5, T6, T7, T8, T9> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
  UnaryMorphism<T8, T9>,
]
type PipeMorphisms9<T1, T2, T3, T4, T5, T6, T7, T8, T9, T10> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
  UnaryMorphism<T8, T9>,
  UnaryMorphism<T9, T10>,
]
type PipeMorphisms10<T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
  UnaryMorphism<T8, T9>,
  UnaryMorphism<T9, T10>,
  UnaryMorphism<T10, T11>,
]

/**
 * Morphism chain ending with a predicate. The leading functions transform the
 * value and the final function tests it, returning boolean.
 * Used by `all`, `any`, `filter`, and other predicate-accepting functions.
 */
type PipePredicates1<T1> = [UnaryPredicate<T1>]
type PipePredicates2<T1, T2> = [UnaryMorphism<T1, T2>, UnaryPredicate<T2>]
type PipePredicates3<T1, T2, T3> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryPredicate<T3>,
]
type PipePredicates4<T1, T2, T3, T4> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryPredicate<T4>,
]
type PipePredicates5<T1, T2, T3, T4, T5> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryPredicate<T5>,
]
type PipePredicates6<T1, T2, T3, T4, T5, T6> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryPredicate<T6>,
]
type PipePredicates7<T1, T2, T3, T4, T5, T6, T7> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryPredicate<T7>,
]
type PipePredicates8<T1, T2, T3, T4, T5, T6, T7, T8> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
  UnaryPredicate<T8>,
]
type PipePredicates9<T1, T2, T3, T4, T5, T6, T7, T8, T9> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
  UnaryMorphism<T8, T9>,
  UnaryPredicate<T9>,
]
type PipePredicates10<T1, T2, T3, T4, T5, T6, T7, T8, T9, T10> = [
  UnaryMorphism<T1, T2>,
  UnaryMorphism<T2, T3>,
  UnaryMorphism<T3, T4>,
  UnaryMorphism<T4, T5>,
  UnaryMorphism<T5, T6>,
  UnaryMorphism<T6, T7>,
  UnaryMorphism<T7, T8>,
  UnaryMorphism<T8, T9>,
  UnaryMorphism<T9, T10>,
  UnaryPredicate<T10>,
]

// -- pipe overloaded call signatures ------------------------------------------

type PipeFn = {
  // All-unary: every function takes one input, returns one output.
  // The composed result is a single unary function.
  <T1, O>(fn1: UnaryMorphism<T1, O>): UnaryMorphism<T1, O>

  <T1, T2, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, T5, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, T5>,
    fn5: UnaryMorphism<T5, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, T5, T6, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, T5>,
    fn5: UnaryMorphism<T5, T6>,
    fn6: UnaryMorphism<T6, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, T5, T6, T7, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, T5>,
    fn5: UnaryMorphism<T5, T6>,
    fn6: UnaryMorphism<T6, T7>,
    fn7: UnaryMorphism<T7, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, T5, T6, T7, T8, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, T5>,
    fn5: UnaryMorphism<T5, T6>,
    fn6: UnaryMorphism<T6, T7>,
    fn7: UnaryMorphism<T7, T8>,
    fn8: UnaryMorphism<T8, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, T5, T6, T7, T8, T9, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, T5>,
    fn5: UnaryMorphism<T5, T6>,
    fn6: UnaryMorphism<T6, T7>,
    fn7: UnaryMorphism<T7, T8>,
    fn8: UnaryMorphism<T8, T9>,
    fn9: UnaryMorphism<T9, O>
  ): UnaryMorphism<T1, O>

  <T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, O>(
    fn1: UnaryMorphism<T1, T2>,
    fn2: UnaryMorphism<T2, T3>,
    fn3: UnaryMorphism<T3, T4>,
    fn4: UnaryMorphism<T4, T5>,
    fn5: UnaryMorphism<T5, T6>,
    fn6: UnaryMorphism<T6, T7>,
    fn7: UnaryMorphism<T7, T8>,
    fn8: UnaryMorphism<T8, T9>,
    fn9: UnaryMorphism<T9, T10>,
    fn10: UnaryMorphism<T10, O>
  ): UnaryMorphism<T1, O>
}

const _guardedPipe = (...fns: unknown[]) => {
  if (fns.length === 0) {
    throw new TypeError(
      "@asd14/m/pipe: expected 'fns' to be 'NonEmpty', got 'Empty'"
    )
  }

  for (let index = 0, length = fns.length; index < length; index++) {
    if (typeof fns[index] !== "function") {
      throw new TypeError(
        `@asd14/m/pipe: expected 'fns[${index}]' to be 'Function', got '${type(fns[index])}'`
      )
    }
  }

  // Each item is a function, checked above
  return _pipe(fns as AnyMorphism[])
}

/**
 * Performs left-to-right unary function composition. Each function takes the
 * output of the previous as its single input.
 *
 * @param {Function} fns - One or more unary functions to compose
 *
 * @returns {Function} A composed unary function
 *
 * @example
 * const inc = (input: number) => input + 1
 *
 * pipe(inc)(2)
 * // => 3
 *
 * @example
 * const inc = (input: number) => input + 1
 *
 * pipe(inc, inc)(2)
 * // => 4
 *
 * @example
 * const sep = "/"
 * const dropLast = (input: string[]) => input.slice(0, -1)
 * const push = (name: string) => (input: string[]) => [...input, name]
 * const split = (by: string) => (input: string) => input.split(by)
 * const join = (by: string) => (input: string[]) => input.join(by)
 * const newName = "index.ts"
 *
 * pipe(split(sep), dropLast, push(newName), join(sep))("src/utils/old.ts")
 * // => "src/utils/index.ts"
 *
 * @example
 * type Todo = { id: number; tags: number[][] }
 *
 * type FindTagIds = (todo: Todo) => number[]
 *
 * // The declared type gives a generic first step its input
 * const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))
 *
 * findTagIds({ id: 1, tags: [[1], [2, 3]] })
 * // => [1, 2, 3]
 *
 * @name pipe
 * @tag Function
 *
 * @see {@link pipeP}
 */
const pipe = _guardedPipe as PipeFn

export { pipe }
export type {
  PipeFn,
  PipeMorphisms1,
  PipeMorphisms2,
  PipeMorphisms3,
  PipeMorphisms4,
  PipeMorphisms5,
  PipeMorphisms6,
  PipeMorphisms7,
  PipeMorphisms8,
  PipeMorphisms9,
  PipeMorphisms10,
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
}

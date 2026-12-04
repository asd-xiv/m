import type { AnyMorphism, UnaryMorphism } from "../../../types/function.js"

import { type } from "../../type/type.js"

type MaybePromise<T> = T | Promise<T>

type PipePFn = {
  // All-unary: every function takes one input, may return sync or async.
  <T1, O>(
    fn1: UnaryMorphism<T1, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, T5, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<T5>>,
    fn5: UnaryMorphism<T5, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, T5, T6, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<T5>>,
    fn5: UnaryMorphism<T5, MaybePromise<T6>>,
    fn6: UnaryMorphism<T6, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, T5, T6, T7, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<T5>>,
    fn5: UnaryMorphism<T5, MaybePromise<T6>>,
    fn6: UnaryMorphism<T6, MaybePromise<T7>>,
    fn7: UnaryMorphism<T7, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, T5, T6, T7, T8, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<T5>>,
    fn5: UnaryMorphism<T5, MaybePromise<T6>>,
    fn6: UnaryMorphism<T6, MaybePromise<T7>>,
    fn7: UnaryMorphism<T7, MaybePromise<T8>>,
    fn8: UnaryMorphism<T8, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, T5, T6, T7, T8, T9, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<T5>>,
    fn5: UnaryMorphism<T5, MaybePromise<T6>>,
    fn6: UnaryMorphism<T6, MaybePromise<T7>>,
    fn7: UnaryMorphism<T7, MaybePromise<T8>>,
    fn8: UnaryMorphism<T8, MaybePromise<T9>>,
    fn9: UnaryMorphism<T9, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>

  <T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, O>(
    fn1: UnaryMorphism<T1, MaybePromise<T2>>,
    fn2: UnaryMorphism<T2, MaybePromise<T3>>,
    fn3: UnaryMorphism<T3, MaybePromise<T4>>,
    fn4: UnaryMorphism<T4, MaybePromise<T5>>,
    fn5: UnaryMorphism<T5, MaybePromise<T6>>,
    fn6: UnaryMorphism<T6, MaybePromise<T7>>,
    fn7: UnaryMorphism<T7, MaybePromise<T8>>,
    fn8: UnaryMorphism<T8, MaybePromise<T9>>,
    fn9: UnaryMorphism<T9, MaybePromise<T10>>,
    fn10: UnaryMorphism<T10, MaybePromise<O>>
  ): UnaryMorphism<T1, Promise<O>>
}

/**
 * Performs left-to-right unary function composition where each function may
 * return a value or a Promise. Each step waits for the previous to resolve
 * before calling the next.
 *
 * @param {Function} fns - One or more unary functions (sync or async) to compose
 *
 * @returns {Function} A composed function returning a Promise
 *
 * @example
 * const incP = (input: number) => Promise.resolve(input + 1)
 * const inc = (input: number) => input + 1
 *
 * await pipeP(incP, inc)(2)
 * // => 4
 *
 * @example
 * type Todo = { id: number; title: string }
 *
 * const fetchTitle = (id: number) => Promise.resolve(`Todo ${id}`)
 *
 * type FindTitle = (todo: Todo) => Promise<string>
 *
 * const findTitle: FindTitle = pipeP(read("id"), fetchTitle)
 *
 * await findTitle({ id: 1, title: "a" })
 * // => "Todo 1"
 *
 * @name pipeP
 * @tag Function
 *
 * @see {@link pipe}
 */
const _guardedPipeP = (...fns: unknown[]) => {
  if (fns.length === 0) {
    throw new TypeError(
      "@asd14/m/pipeP: expected 'fns' to be 'NonEmpty', got 'Empty'"
    )
  }

  for (let index = 0, length = fns.length; index < length; index++) {
    if (typeof fns[index] !== "function") {
      throw new TypeError(
        `@asd14/m/pipeP: expected 'fns[${index}]' to be 'Function', got '${type(fns[index])}'`
      )
    }
  }

  // Each item is a function, checked above
  const finalFns = fns as AnyMorphism[]

  return (input: unknown) => {
    // The executor turns a throw of the first function into a rejection
    let acc = new Promise<unknown>(resolve => {
      resolve(finalFns[0]!(input))
    })

    for (let index = 1, length = fns.length; index < length; index++) {
      acc = acc.then((result): unknown => finalFns[index]!(result))
    }

    return acc
  }
}

const pipeP = _guardedPipeP as PipePFn

export { pipeP }
export type { PipePFn }

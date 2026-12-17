import { _readCycle } from "./_utils/read-cycle.js"
import type { Primitive } from "../../types/basic.js"
import type { MorphismPipe } from "../../types/function.js"
import type { PlainObject } from "../../types/object.js"

import { isPlainObject } from "../is/is.js"
import { type } from "../type/type.js"
import { _toFunction } from "#self/_utils/to-function.ts"
import { _walk } from "#self/_utils/walk.ts"

/** The keys from the input to a value, eg. `["todos", 0, "title"]` */
type WalkPath = readonly (string | number)[]

/**
 * A function the walk calls on each value, eg. `when(isString, trim)`. It gets
 * any value, so it takes `unknown`
 */
type WalkStep = (value: unknown) => unknown

/**
 * What the walk puts where an object contains itself: a value, or a function
 * or pipe array that gets the path to that object
 */
type WalkCycle =
  | Primitive
  | null
  | PlainObject
  | ((path: WalkPath) => unknown)
  | MorphismPipe<WalkPath, unknown>

type WalkOptions =
  | WalkStep
  | MorphismPipe<unknown, unknown>
  | {
      /** The step the walk calls on each value, or an array of steps */
      enter: WalkStep | MorphismPipe<unknown, unknown>
      /**
       * What the walk puts where an object contains itself: a value, or a
       * function or pipe array that gets the path to that object. Without it,
       * `walk` throws on a cycle
       */
      cycle?: WalkCycle
    }

// Only the user sets Output, see SPEC principle 2
type WalkFn = {
  <Output = unknown>(options: WalkOptions): (input: unknown) => NoInfer<Output>
  <Output = unknown>(options: WalkOptions, input: unknown): NoInfer<Output>
}

/**
 * Call a step on a value and on each value inside it, at any depth, eg. to
 * trim each string of a request body.
 *
 * The walk calls the step on a value first, then enters what the step
 * returns, if it is an array or a plain object. A `Map`, a `Date` or a class
 * instance stays one value, unless the step turns it into an array or a plain
 * object.
 *
 * A step that turns a string into an array of strings, eg.
 * `when(isString, split(","))`, overflows the stack: the walk enters each
 * array and calls the step on each string inside it, without end.
 *
 * TypeScript cannot know what the step returns at runtime, so `walk` returns
 * `unknown`. Name the output type, eg. `walk<Todo>(step)`, to type the next
 * step of a pipe.
 *
 * Input is never mutated. The walk copies only an array or an object in which
 * a value changes, and shares the rest with the input. A copied object has
 * `Object.prototype` and loses its non-enumerable keys. When no value changes,
 * `walk` returns the input itself.
 *
 * A cycle is an object that contains itself, eg. `todo.self = todo`. `walk`
 * throws on a cycle, unless the `cycle` option sets what to put at
 * `todo.self`. The step gets each value first, so it can also turn
 * `todo.self` into a value the walk does not enter, eg. a string. An object
 * under two keys, eg. `{ left: a, right: a }`, is no cycle: the walk enters it
 * under each key.
 *
 * The walk recurses once per level. It throws a `RangeError` on an input
 * nested deeper than the stack allows, about 4,000 levels.
 *
 * The walk enters an object once for each key that points to it. When the
 * input contains the same object under two keys, level after level, the work
 * doubles with each level. What `JSON.parse` returns never contains the same
 * object under two keys.
 *
 * @param {Function|Array|Object} options - A step, an array of steps, or
 * `{ enter, cycle }`
 * @param {*} input - Any value
 *
 * @returns {*} The input, with each value the step changed
 *
 * @throws {TypeError} When `cycle` is not set and the walk would enter an
 * object from inside itself, eg.
 * `@asd14/m/walk: expected 'input.self' to be 'Acyclic', got 'Cycle' to 'input'`
 * @throws {RangeError} When the input is nested deeper than the stack allows,
 * about 4,000 levels
 *
 * @example
 * walk(when(isString, trim), { name: " ana ", tags: [" a ", 7] })
 * // => { name: "ana", tags: ["a", 7] }
 *
 * walk([when(isString, trim), when(isNumber, String)], { id: 7, name: " ana " })
 * // => { id: "7", name: "ana" }
 *
 * const todo = { title: " a " }
 *
 * todo.self = todo
 *
 * walk({ enter: when(isString, trim), cycle: "[Circular]" }, todo)
 * // => { title: "a", self: "[Circular]" }
 *
 * type Todo = { title: string }
 *
 * const findTitle = pipe(walk<Todo>(when(isString, trim)), read("title"))
 *
 * findTitle({ title: " a " })
 * // => "a"
 *
 * const user = { name: "ana" }
 *
 * walk(when(isString, trim), user) === user
 * // => true: no value changed, so the walk copied nothing
 *
 * @name walk
 * @tag Any value
 *
 * @see {@link walkIndexed} to pass the step the path to each value
 * @see {@link walked} to put a value in place as it is, without calling the step
 * on it
 * @see {@link toJsonValue} to turn any value into data that `JSON.stringify` accepts
 */
const walk = ((...params: unknown[]) => {
  const options = params[0]
  let step: WalkStep
  let cycle: unknown

  if (typeof options === "function" || Array.isArray(options)) {
    step = _toFunction(options, { fnName: "walk", paramName: "options" })
  } else if (isPlainObject(options)) {
    step = _toFunction(
      Object.hasOwn(options, "enter") ? options["enter"] : undefined,
      { fnName: "walk", paramName: "options.enter" }
    )
    cycle = _readCycle(options, { fnName: "walk" })
  } else {
    throw new TypeError(
      `@asd14/m/walk: expected 'options' to be 'Function', 'Array' or 'Object', got '${type(options)}'`
    )
  }

  // A step gets only the value, SPEC rule 7. A curried function of m reads
  // two arguments as its options and its input, eg. `trim(value, path)`
  const enter = (value: unknown): unknown => step(value)

  // @signature (options) => (input)
  if (params.length === 1) {
    return (input: unknown) => _walk(input, { enter, cycle, fnName: "walk" })
  }

  // @signature (options, input)
  return _walk(params[1], { enter, cycle, fnName: "walk" })
}) as WalkFn

export { walk }
export type { WalkCycle, WalkFn, WalkOptions, WalkPath, WalkStep }

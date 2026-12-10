import { _walk } from "../../_utils/walk.js"
import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"
import { _readCycle } from "../_utils/read-cycle.js"
import type { WalkCycle, WalkPath } from "../walk.js"

/**
 * The callback the walk calls on each value, with the path to the value. It
 * gets any value, so it takes `unknown`
 */
type WalkIndexedCallback = (value: unknown, path: WalkPath) => unknown

type WalkIndexedOptions =
  | WalkIndexedCallback
  | {
      /** The callback the walk calls on each value, with the path to it */
      enter: WalkIndexedCallback
      /**
       * What the walk puts where an object contains itself: a value, or a
       * function or pipe array that gets the path to that object. Without it,
       * `walkIndexed` throws on a cycle
       */
      cycle?: WalkCycle
    }

// Only the user sets Output, see SPEC principle 2
type WalkIndexedFn = {
  <Output = unknown>(
    options: WalkIndexedOptions
  ): (input: unknown) => NoInfer<Output>
  <Output = unknown>(
    options: WalkIndexedOptions,
    input: unknown
  ): NoInfer<Output>
}

/**
 * Call a callback on a value and on each value inside it, at any depth, with
 * the path to the value, eg. to cap the depth or to hide a key by its path.
 *
 * `walkIndexed` walks as `walk` does: it calls the callback on a value first,
 * then enters what the callback returns, if it is an array or a plain object.
 * The path is a new array on each call, eg. `["todos", 0, "title"]`, and `[]`
 * for the input.
 *
 * `options` and `enter` accept a function only, not a pipe array: a pipe calls
 * each step with one value, so its steps would never get the path.
 *
 * Input is never mutated. The walk copies only an array or an object in which
 * a value changes, and shares the rest with the input. A copied object has
 * `Object.prototype` and loses its non-enumerable keys. When no value changes,
 * `walkIndexed` returns the input itself.
 *
 * The walk enters an object once for each key that points to it. When the
 * input contains the same object under two keys, level after level, the work
 * doubles with each level. What `JSON.parse` returns never contains the same
 * object under two keys.
 *
 * @param {Function|Object} options - A callback that gets the value and its
 * path, or `{ enter, cycle }`
 * @param {*} input - Any value
 *
 * @returns {*} The input, with each value the callback changed
 *
 * @throws {TypeError} When `cycle` is not set and the walk would enter an
 * object from inside itself, eg.
 * `@asd14/m/walkIndexed: expected 'input.self' to be 'Acyclic', got 'Cycle' to 'input'`
 * @throws {RangeError} When the input is nested deeper than the stack allows,
 * about 4,000 levels
 *
 * @example
 * const hidePassword = (value: unknown, path: WalkPath) =>
 *   path.at(-1) === "password" ? "[Hidden]" : value
 *
 * walkIndexed(hidePassword, { user: { name: "ana", password: "hunter2" } })
 * // => { user: { name: "ana", password: "[Hidden]" } }
 *
 * const team = { name: "core", members: [] }
 *
 * team.members.push({ name: "ana", password: "hunter2", team })
 *
 * walkIndexed({ enter: hidePassword, cycle: "[Circular]" }, team)
 * // => {
 * //   name: "core",
 * //   members: [{ name: "ana", password: "[Hidden]", team: "[Circular]" }],
 * // }
 *
 * const capDepth = (value: unknown, path: WalkPath) =>
 *   path.length === 2 && (isArray(value) || isPlainObject(value)) ? "[…]" : value
 *
 * type Log = { user: { team: string } }
 *
 * const findTeam = pipe(walkIndexed<Log>(capDepth), read(["user", "team"]))
 *
 * findTeam({ user: { team: { name: "core" } } })
 * // => "[…]"
 *
 * @name walkIndexed
 * @tag Any value
 *
 * @see {@link walked} to put a value in place as it is, without calling the
 * callback on it
 * @see {@link walk} to call a step on each value, without the path
 */
const walkIndexed = ((...params: unknown[]) => {
  const options = params[0]
  let callback: unknown = options
  let cycle: unknown

  if (isPlainObject(options)) {
    callback = Object.hasOwn(options, "enter") ? options["enter"] : undefined

    if (typeof callback !== "function") {
      throw new TypeError(
        `@asd14/m/walkIndexed: expected 'options.enter' to be 'Function', got '${type(callback)}'`
      )
    }

    cycle = _readCycle(options, { fnName: "walkIndexed" })
  } else if (typeof callback !== "function") {
    throw new TypeError(
      `@asd14/m/walkIndexed: expected 'options' to be 'Function' or 'Object', got '${type(options)}'`
    )
  }

  // The checks above passed, and `WalkIndexedCallback` types the callback to
  // take a path. Each call gets a copy, since the walk changes the path after
  // the call
  const enter = (value: unknown, path: WalkPath): unknown =>
    (callback as WalkIndexedCallback)(value, [...path])

  const run = (input: unknown): unknown =>
    _walk(input, { enter, cycle, fnName: "walkIndexed" })

  // @signature (options) => (input)
  if (params.length === 1) {
    return run
  }

  // @signature (options, input)
  return run(params[1])
}) as WalkIndexedFn

export { walkIndexed }
export type { WalkIndexedCallback, WalkIndexedFn, WalkIndexedOptions }

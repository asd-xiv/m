import { _formatPath } from "./format-path.js"
import { _setOwn } from "./set-own.js"
import type { PlainObject } from "../../types/object.js"

import { isPlainObject } from "../is/is.js"

type Path = readonly (string | number)[]

type Options = {
  /**
   * The function the walk calls on each value, with the path to the value.
   * The walk changes the path array after the call, so copy it to keep it
   */
  enter: (value: unknown, path: Path) => unknown
  /**
   * What the walk puts where an object contains itself: a function gets the
   * path to that object, and the walk puts any other value as it is. With
   * `undefined`, the walk throws
   */
  cycle: unknown
  /** The public function to name in an error, eg. `walk` */
  fnName: string
}

type State = Options & {
  /**
   * Maps each ancestor, an input value or what `enter` returned for it, to
   * the length of its path
   */
  ancestors: Map<unknown, number>
  /** The keys from the input to the value the walk is on */
  path: (string | number)[]
}

/**
 * A value the walk puts in place as it is, without calling `enter` on it or
 * entering it. `walked` is the public function that builds one
 */
class _Walked<T> {
  readonly value: T

  constructor(value: T) {
    this.value = value
    Object.freeze(this)
  }
}

const _isWalked = (value: unknown): value is _Walked<unknown> =>
  value instanceof _Walked

const _isReference = (value: unknown): value is object =>
  (typeof value === "object" && value !== null) || typeof value === "function"

const _toCycle = (depth: number, state: State): unknown => {
  const { cycle, fnName, path } = state
  const ancestorPath = path.slice(0, depth)

  if (cycle === undefined) {
    throw new TypeError(
      `@asd14/m/${fnName}: expected '${_formatPath(path, "input")}' to be 'Acyclic', got 'Cycle' to '${_formatPath(ancestorPath, "input")}'`
    )
  }

  // The public function turned a pipe array into a function. `WalkCycle`
  // types that function to take a path
  const result =
    typeof cycle === "function"
      ? (cycle as (path: Path) => unknown)(ancestorPath)
      : cycle

  return _isWalked(result) ? result.value : result
}

// The stack limits the depth of the walk, and the size of this frame sets the
// limit. Two index loops and no destructuring keep it small: with a `for…of`
// loop and destructuring, the walk overflowed at 3,200 levels, not 4,600
const _visit = (value: unknown, state: State): unknown => {
  // A walked value is final, wherever the walk meets it: in the input, inside
  // what enter returned, or as what enter returned
  if (_isWalked(value)) {
    return value.value
  }

  const result = state.enter(value, state.path)

  if (_isWalked(result)) {
    return result.value
  }

  if (!Array.isArray(result) && !isPlainObject(result)) {
    return result
  }

  // The walk never enters an object from inside itself. `enter` gets the
  // value first, so it can turn a reference to an ancestor into a value the
  // walk does not enter
  const ancestorDepth =
    state.ancestors.get(value) ?? state.ancestors.get(result)

  if (ancestorDepth !== undefined) {
    return _toCycle(ancestorDepth, state)
  }

  state.ancestors.set(result, state.path.length)

  if (_isReference(value)) {
    state.ancestors.set(value, state.path.length)
  }

  if (Array.isArray(result)) {
    let copy: unknown[] | undefined

    for (let index = 0; index < result.length; index++) {
      const child: unknown = result[index]

      state.path.push(index)
      const walked = _visit(child, state)
      state.path.pop()

      if (!Object.is(walked, child)) {
        // Copy on write: the first change copies the array, holes included
        // eslint-disable-next-line unicorn/prefer-spread -- a spread fills each hole with undefined
        copy ??= result.slice()
        copy[index] = walked
      }
    }

    state.ancestors.delete(result)
    state.ancestors.delete(value)

    return copy ?? result
  }

  const objectKeys = Object.keys(result)
  let copy: PlainObject | undefined

  for (let index = 0; index < objectKeys.length; index++) {
    const key = objectKeys[index]!
    const child = result[key]

    state.path.push(key)
    const walked = _visit(child, state)
    state.path.pop()

    if (!Object.is(walked, child)) {
      // Copy on write: the first change copies the object
      copy ??= { ...result }
      _setOwn(copy, key, walked)
    }
  }

  state.ancestors.delete(result)
  state.ancestors.delete(value)

  return copy ?? result
}

/**
 * Call `enter` on a value, then on each value inside what `enter` returns, at
 * any depth. The walk enters what `enter` returns when it is an array or a
 * plain object.
 *
 * The walk returns each array and object as it is until a value inside it
 * changes, by `Object.is`. On the first change, the walk copies it, an array
 * with `slice` to keep its holes and an object with a spread, then writes each
 * change into the copy. It never writes into the input.
 *
 * The walk never enters an object from inside itself. When `enter` returns an
 * array or a plain object, and the value or what `enter` returned is an
 * ancestor, the walk puts `cycle` in its place. An object under two keys, eg.
 * `{ left: a, right: a }`, is no cycle: the walk enters it under each key.
 *
 * The walk puts a walked value, see `_Walked`, in place as it is.
 *
 * @example
 * const trimString = (value: unknown) =>
 *   typeof value === "string" ? value.trim() : value
 *
 * _walk({ tags: [" a "] }, { enter: trimString, cycle: undefined, fnName: "walk" })
 * // => { tags: ["a"] }
 */
const _walk = (input: unknown, options: Options): unknown =>
  _visit(input, { ...options, ancestors: new Map(), path: [] })

export { _walk, _Walked }

import type { PlainObject } from "../../types/object.ts"

import { isPlainObject } from "../is/is.ts"
import { type } from "../type/type.ts"

// A container that may be missing, eg. the value of `tags?: string[]`
type IsEmptyInput =
  | string
  | readonly unknown[]
  | PlainObject
  | ReadonlyMap<unknown, unknown>
  | ReadonlySet<unknown>
  | null
  | undefined

type IsEmptyFn = (input: IsEmptyInput) => boolean

/**
 * Test if a container is empty or missing: a string, an array, a plain
 * object, a `Map` or a `Set` with no characters, items, own keys or entries,
 * or `null` or `undefined`.
 *
 * Any other value throws, `NaN` included: test a number with `isNothing`.
 *
 * @param {string|Array|Object|Map|Set|null|undefined} input - Container to
 * test
 *
 * @returns {boolean} True if the input is empty or missing
 *
 * @throws {TypeError} When the input is not a string, an array, a plain
 * object, a `Map`, a `Set`, `null` or `undefined`
 *
 * @example
 * isEmpty("")        // => true
 * isEmpty([])        // => true
 * isEmpty({})        // => true
 * isEmpty(new Set()) // => true
 * isEmpty(undefined) // => true
 * isEmpty([1])       // => false
 * isEmpty("  ")      // => false
 *
 * filterWith({ tags: isEmpty }, [{ id: 1 }, { id: 2, tags: ["home"] }])
 * // => [{ id: 1 }]
 *
 * isEmpty(0)
 * // throws "@asd14/m/isEmpty: expected 'input' to be 'String', 'Array', 'Object', 'Map', 'Set', 'Null' or 'Undefined', got 'Number'"
 *
 * @name isEmpty
 * @tag Array
 * @tag Object
 * @tag String
 *
 * @see {@link isNothing}
 * @see {@link not}
 */
const isEmpty: IsEmptyFn = input => {
  if (input === null || input === undefined) {
    return true
  }

  if (typeof input === "string" || Array.isArray(input)) {
    return input.length === 0
  }

  if (isPlainObject(input)) {
    return Object.keys(input).length === 0
  }

  // instanceof compares with the constructors of this realm only. The tag
  // names a Map or a Set from any realm, eg. a vm context. TypeScript cannot
  // read the tag, and Array.isArray leaves a readonly array in the type
  const tag = Object.prototype.toString.call(input)

  if (tag === "[object Map]" || tag === "[object Set]") {
    return (
      (input as ReadonlyMap<unknown, unknown> | ReadonlySet<unknown>).size === 0
    )
  }

  throw new TypeError(
    `@asd14/m/isEmpty: expected 'input' to be 'String', 'Array', 'Object', 'Map', 'Set', 'Null' or 'Undefined', got '${type(input)}'`
  )
}

export { isEmpty }
export type { IsEmptyFn, IsEmptyInput }

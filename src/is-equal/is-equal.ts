type IsEqualFn = {
  // Curried: T comes from where the predicate is used, eg. the key of a
  // matcher, not from `a`. `isEqual(7)` then takes `number | undefined` on an
  // optional key, and `a` is checked against T. First, because TypeScript
  // types a failed call by the first overload that takes its arguments: a
  // wrong `a` reports one error, and no second one on the result
  <T>(a: NoInfer<T>): (b: T) => boolean

  // Last, because TypeScript reads a function passed as a value by its last
  // overload: a bare `isEqual` is a predicate of two values
  <T>(a: T, b: T): boolean
}

const _isEqual = (a: unknown, b: unknown): boolean =>
  Number.isNaN(a) && Number.isNaN(b) ? true : a === b

/**
 * Check if two values are equal with SameValueZero, as
 * `Array.prototype.includes`: `===`, except that `NaN` equals `NaN`. An array
 * or an object equals only itself.
 *
 * Curried, the predicate takes its type from where it is used, eg. an optional
 * key of a matcher, and checks `a` against it. With no type to take, it takes
 * any value.
 *
 * @param {unknown} a - First value
 * @param {unknown} b - Second value
 *
 * @returns {boolean} True if values are strictly equal
 *
 * @example
 * isEqual(2, 2)
 * // => true
 *
 * isEqual("2")(2)
 * // => false
 *
 * isEqual(NaN, NaN)
 * // => true
 *
 * isEqual([1])([1])
 * // => false
 *
 * type Todo = { id: number; ownerId?: number }
 *
 * const todos: Todo[] = [{ id: 1 }, { id: 2, ownerId: 7 }]
 *
 * filterWith({ ownerId: not(isEqual(7)) }, todos)
 * // => [{ id: 1 }]
 *
 * @name isEqual
 * @tag Any value
 */
const isEqual = ((...params: unknown[]) => {
  // @signature (a) => (b)
  if (params.length === 1) {
    return (b: unknown) => _isEqual(params[0], b)
  }

  // @signature (a, b)
  return _isEqual(params[0], params[1])
}) as IsEqualFn

export { isEqual }
export type { IsEqualFn }

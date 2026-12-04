import type { PlainObject } from "../../../types/object.js"
import type {
  MatcherFor,
  MatcherInput,
  MatcherShape,
} from "../../../types/object.matcher.js"

import { type } from "../../type/type.js"
import { _buildMatch } from "../../utils/build-match.js"
import { any } from "../any.js"

// What a call returns: the result for the input, or a step without it. A step
// whose item type nothing gives takes it from the input it gets later
type AnyWithResult<T, M, Input> = Input extends readonly [
  readonly PlainObject[],
]
  ? boolean
  : [T] extends [never]
    ? (input: readonly MatcherShape<M>[]) => boolean
    : (input: readonly T[]) => boolean

// One signature over a matcher and an optional input. The item type comes from
// the input, from the type a declared pipe expects, or from a type argument
type AnyWithFn = <
  T extends PlainObject = never,
  M extends PlainObject = T,
  Input extends MatcherInput = readonly [],
>(
  ...params: readonly [match: MatcherFor<T, M, Input>, ...input: Input]
) => AnyWithResult<T, M, Input>

const _anyWith = (
  predicate: (input: unknown) => boolean,
  input: unknown
): boolean => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/anyWith: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  return any(predicate, input)
}

/**
 * Test if any object of an array satisfies a matcher.
 *
 * A matcher key takes a value, compared with SameValueZero, a predicate, or a
 * pipe chain ending in a predicate. A `!` before a key negates its test. Only
 * own keys count. A matcher value is never an array, since an array is a pipe.
 * Match an array with a predicate.
 *
 * Input is never mutated.
 *
 * @param {Object} match - Key matchers
 * @param {Array} input - Array of objects
 *
 * @returns {boolean} True if at least one object matches
 *
 * @example
 * anyWith({ role: "admin" }, [{ role: "user" }, { role: "admin" }])
 * // => true
 *
 * anyWith({ role: "admin" })([{ role: "user" }])
 * // => false
 *
 * anyWith({ "!role": "user" }, [{ role: "user" }, { role: "admin" }])
 * // => true
 *
 * type Account = { active: boolean; role: string }
 * type HasActiveAdmin = (input: Account[]) => boolean
 *
 * const hasActiveAdmin: HasActiveAdmin = pipe(
 *   filter(account => account.active),
 *   anyWith({ role: "admin" })
 * )
 *
 * hasActiveAdmin([
 *   { active: true, role: "admin" },
 *   { active: false, role: "user" }
 * ])
 * // => true
 *
 * @name anyWith
 * @tag Array
 *
 * @see {@link any}
 * @see {@link allWith}
 * @see {@link countWith}
 */
const anyWith = ((...params: unknown[]) => {
  const predicate = _buildMatch(params[0], {
    fnName: "anyWith",
    inputName: "input[*]",
  })

  // @signature (match) => (input)
  if (params.length === 1) {
    return (input: unknown) => _anyWith(predicate, input)
  }

  // @signature (match, input)
  return _anyWith(predicate, params[1])
}) as AnyWithFn

export { anyWith, anyWith as hasWith }
export type { AnyWithFn }

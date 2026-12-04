import type { PlainObject } from "../../../types/object.js"
import type {
  MatcherFor,
  MatcherInput,
  MatcherShape,
} from "../../../types/object.matcher.js"
import { type } from "../../type/type.js"
import { _buildMatch } from "../../utils/build-match.js"
import { all } from "../all.js"

// What a call returns: the result for the input, or a step without it. A step
// whose item type nothing gives takes it from the input it gets later
type AllWithResult<T, M, Input> = Input extends readonly [
  readonly PlainObject[],
]
  ? boolean
  : [T] extends [never]
    ? (input: readonly MatcherShape<M>[]) => boolean
    : (input: readonly T[]) => boolean

// One signature over a matcher and an optional input. The item type comes from
// the input, from the type a declared pipe expects, or from a type argument
type AllWithFn = <
  T extends PlainObject = never,
  M extends PlainObject = T,
  Input extends MatcherInput = readonly [],
>(
  ...params: readonly [match: MatcherFor<T, M, Input>, ...input: Input]
) => AllWithResult<T, M, Input>

const _allWith = (
  predicate: (input: unknown) => boolean,
  input: unknown
): boolean => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/allWith: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  return all(predicate, input)
}

/**
 * Test if all objects of an array satisfy a matcher.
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
 * @returns {boolean} True if every object matches
 *
 * @example
 * allWith({ active: true }, [{ active: true }, { active: true }])
 * // => true
 *
 * allWith({ active: true })([{ active: true }, { active: false }])
 * // => false
 *
 * allWith({ "!role": "banned" }, [{ role: "user" }, { role: "admin" }])
 * // => true
 *
 * type Member = { team: string; active: boolean }
 * type AreTeamAActive = (input: Member[]) => boolean
 *
 * const areTeamAActive: AreTeamAActive = pipe(
 *   filter(member => member.team === "a"),
 *   allWith({ active: true })
 * )
 *
 * areTeamAActive([{ team: "a", active: true }, { team: "b", active: false }])
 * // => true
 *
 * @name allWith
 * @tag Array
 *
 * @see {@link all}
 * @see {@link anyWith}
 * @see {@link countWith}
 */
const allWith = ((...params: unknown[]) => {
  const predicate = _buildMatch(params[0], {
    fnName: "allWith",
    inputName: "input[*]",
  })

  // @signature (match) => (input)
  if (params.length === 1) {
    return (input: unknown) => _allWith(predicate, input)
  }

  // @signature (match, input)
  return _allWith(predicate, params[1])
}) as AllWithFn

export { allWith }
export type { AllWithFn }

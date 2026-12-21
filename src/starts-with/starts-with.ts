import type { SameKind } from "../../types/array.js"
import { isEqual } from "../is-equal/is-equal.js"
import { type } from "../type/type.js"

type StartsWithFn = {
  // The item type comes from the input, so the prefix `[]` takes any array
  <T, Prefix extends string | readonly T[]>(
    prefix: Prefix,
    input: SameKind<Prefix, T>
  ): boolean

  // The item type comes from the prefix. The step has one signature, because
  // TypeScript infers a function in a pipe array from its last signature only
  <Prefix extends string | readonly unknown[]>(
    prefix: Prefix
  ): (input: SameKind<Prefix, Prefix[number]>) => boolean
}

const _startsWith = (
  prefix: string | readonly unknown[],
  input: unknown
): boolean => {
  if (typeof prefix === "string") {
    if (typeof input !== "string") {
      throw new TypeError(
        `@asd14/m/startsWith: expected 'input' to be 'String', got '${type(input)}'`
      )
    }

    return input.startsWith(prefix)
  }

  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/startsWith: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  if (prefix.length > input.length) {
    return false
  }

  for (let i = 0, length = prefix.length; i < length; i++) {
    if (!isEqual(prefix[i], input[i])) {
      return false
    }
  }

  return true
}

/**
 * Check if a string or an array starts with a prefix of the same kind.
 *
 * Array items compare with SameValueZero, as `Array.prototype.includes`: `NaN`
 * equals `NaN`. A string compares by UTF-16 code units, as
 * `String.prototype.startsWith`. Every input starts with an empty prefix.
 *
 * Input is never mutated.
 *
 * @param {string|Array} prefix - Start to look for, the same kind as the input
 * @param {string|Array} input - String or array to check
 *
 * @returns {boolean} True if the input starts with the prefix
 *
 * @throws {TypeError} When the prefix and the input are different kinds, eg.
 * `startsWith("a", ["a", "b"])`
 *
 * @example
 * startsWith("@", "@throws {Error}")
 * // => true
 *
 * startsWith([1, 2], [1, 2, 3])
 * // => true
 *
 * pipe(
 *   split("\n"),
 *   filter(startsWith("@"))
 * )("@param id\nThe user id\n@returns User")
 * // => ["@param id", "@returns User"]
 *
 * startsWith([NaN], [NaN, 1])
 * // => true
 *
 * startsWith("", "abc")
 * // => true
 *
 * @name startsWith
 * @tag Array
 * @tag String
 *
 * @see {@link endsWith} to check the end of a string or an array
 */
const startsWith = ((...params: unknown[]) => {
  const prefix = params[0]

  if (typeof prefix !== "string" && !Array.isArray(prefix)) {
    throw new TypeError(
      `@asd14/m/startsWith: expected 'prefix' to be 'String' or 'Array', got '${type(prefix)}'`
    )
  }

  // @signature (prefix) => (input)
  if (params.length === 1) {
    return (input: unknown) => _startsWith(prefix, input)
  }

  // @signature (prefix, input)
  return _startsWith(prefix, params[1])
}) as StartsWithFn

export { startsWith }
export type { StartsWithFn }

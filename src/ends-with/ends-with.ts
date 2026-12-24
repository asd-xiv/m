import type { SameKind } from "../../types/array.ts"
import { isEqual } from "../is-equal/is-equal.ts"
import { type } from "../type/type.ts"

type EndsWithFn = {
  // The item type comes from the input, so the suffix `[]` takes any array
  <T, Suffix extends string | readonly T[]>(
    suffix: Suffix,
    input: SameKind<Suffix, T>
  ): boolean

  // The item type comes from the suffix. The step has one signature, because
  // TypeScript infers a function in a pipe array from its last signature only
  <Suffix extends string | readonly unknown[]>(
    suffix: Suffix
  ): (input: SameKind<Suffix, Suffix[number]>) => boolean
}

const _endsWith = (
  suffix: string | readonly unknown[],
  input: unknown
): boolean => {
  if (typeof suffix === "string") {
    if (typeof input !== "string") {
      throw new TypeError(
        `@asd14/m/endsWith: expected 'input' to be 'String', got '${type(input)}'`
      )
    }

    return input.endsWith(suffix)
  }

  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/endsWith: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  const offset = input.length - suffix.length

  if (offset < 0) {
    return false
  }

  for (let i = 0, length = suffix.length; i < length; i++) {
    if (!isEqual(suffix[i], input[offset + i])) {
      return false
    }
  }

  return true
}

/**
 * Check if a string or an array ends with a suffix of the same kind.
 *
 * Array items compare with SameValueZero, as `Array.prototype.includes`: `NaN`
 * equals `NaN`. A string compares by UTF-16 code units, as
 * `String.prototype.endsWith`. Every input ends with an empty suffix.
 *
 * Input is never mutated.
 *
 * @param {string|Array} suffix - End to look for, the same kind as the input
 * @param {string|Array} input - String or array to check
 *
 * @returns {boolean} True if the input ends with the suffix
 *
 * @throws {TypeError} When the suffix and the input are different kinds, eg.
 * `endsWith("a", ["b", "a"])`
 *
 * @example
 * endsWith(".ts", "src/index.ts")
 * // => true
 *
 * endsWith([2, 3], [1, 2, 3])
 * // => true
 *
 * pipe(
 *   split(","),
 *   filter(endsWith(".ts"))
 * )("index.ts,README.md,cli.ts")
 * // => ["index.ts", "cli.ts"]
 *
 * endsWith([NaN], [1, NaN])
 * // => true
 *
 * endsWith("", "abc")
 * // => true
 *
 * @name endsWith
 * @tag Array
 * @tag String
 *
 * @see {@link startsWith} to check the start of a string or an array
 */
const endsWith = ((...params: unknown[]) => {
  const suffix = params[0]

  if (typeof suffix !== "string" && !Array.isArray(suffix)) {
    throw new TypeError(
      `@asd14/m/endsWith: expected 'suffix' to be 'String' or 'Array', got '${type(suffix)}'`
    )
  }

  // @signature (suffix) => (input)
  if (params.length === 1) {
    return (input: unknown) => _endsWith(suffix, input)
  }

  // @signature (suffix, input)
  return _endsWith(suffix, params[1])
}) as EndsWithFn

export { endsWith }
export type { EndsWithFn }

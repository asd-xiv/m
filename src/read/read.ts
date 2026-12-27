import type { DeepValue } from "../../types/object.ts"

import { type } from "../type/type.ts"
import { _readPath } from "#self/_utils/read-path.ts"

type ReadFn = {
  // Deep path, uncurried
  <I, P extends readonly (string | number)[]>(
    path: readonly [...P],
    input: I
  ): DeepValue<I, P>

  // Single key, uncurried
  <I, K extends keyof I & string>(path: K, input: I): DeepValue<I, [K]>

  // Single key, curried. Partial, so an optional key reads as `T | undefined`
  <K extends string>(
    path: K
  ): <I extends Partial<Record<K, unknown>>>(input: I) => DeepValue<I, [K]>

  // Deep path, curried
  <P extends readonly (string | number)[]>(
    path: readonly [...P]
  ): <I>(input: I) => DeepValue<I, P>

  // Fallback: plain string
  (path: string): (input: unknown) => unknown
}

/**
 * Read a value from an object by key or deep path. Returns `undefined` for a
 * missing path. Only own keys count: `read("toString")({})` is `undefined`.
 *
 * For a default, pipe the value into `defaultTo`.
 *
 * @param {string|Array} path - Property key or array of keys for deep access
 * @param {unknown} [input] - Source object to read from
 *
 * @returns {unknown} The value at path, or `undefined` if missing
 *
 * @example
 * read("name", { name: "alice", age: 30 })
 * // => "alice"
 *
 * read("name")({ name: "alice", age: 30 })
 * // => "alice"
 *
 * read("missing")({ name: "alice" })
 * // => undefined
 *
 * read(["a", "b"])({ a: { b: "deep" } })
 * // => "deep"
 *
 * // In a pipe, with a default
 * type Config = { port?: number }
 *
 * type ToPort = (input: Config) => number
 *
 * const toPort: ToPort = pipe(read("port"), defaultTo(3000))
 *
 * toPort({})
 * // => 3000
 *
 * // In a pipe array, typed from the input
 * filter([read("id"), isSomething], [{ id: 1 }, {}, { id: 0 }])
 * // => [{ id: 1 }, { id: 0 }]
 *
 * @name read
 * @tag Object
 * @alias get
 *
 * @see {@link defaultTo} to read with a default
 * @see {@link pick}
 * @see {@link pluck} to read one key of each object in an array
 * @see {@link update}
 * @see {@link write}
 */
const read = ((...params: unknown[]) => {
  const path = params[0]

  if (typeof path !== "string" && !Array.isArray(path)) {
    throw new TypeError(
      `@asd14/m/read: expected 'path' to be 'String' or 'Array', got '${type(path)}'`
    )
  }

  const segments = Array.isArray(path) ? path : [path]

  // @signature (path) => (input)
  if (params.length === 1) {
    return (input: unknown) => _readPath(segments, input)
  }

  // @signature (path, input)
  return _readPath(segments, params[1])
}) as ReadFn

export { read, read as get }
export type { ReadFn }

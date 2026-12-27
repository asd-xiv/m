/**
 * Read the value at a path, one own key per segment. Returns `undefined` when a
 * segment is missing, is only on the prototype, or follows a value that is not
 * an object.
 *
 * @example
 * _readPath(["author", "name"], { author: { name: "Ada" } })
 * // => "Ada"
 *
 * _readPath(["toString"], {})
 * // => undefined
 */
const _readPath = (
  path: readonly (string | number)[],
  input: unknown
): unknown => {
  let result: unknown = input

  for (let i = 0, length = path.length; i < length; i++) {
    if (result === null || typeof result !== "object") {
      return undefined
    }

    const segment = path[i]!

    result = Object.hasOwn(result, segment)
      ? (result as Record<string | number, unknown>)[segment]
      : undefined
  }

  return result
}

export { _readPath }

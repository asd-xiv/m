import { type } from "../type/type.ts"

type GuardKeysFn = (
  keys: unknown,
  options: {
    /** The public function to name in the error, eg. `pick` */
    fnName: string
  }
) => asserts keys is readonly string[]

/**
 * Throw when a list of keys is not an array of strings. An error names the
 * public function and the item, eg.
 * `@asd14/m/pick: expected 'keys[1]' to be 'String'`.
 *
 * JavaScript reads the key `["password"]` as `"password"`, but `Set.has` does not
 * match the two. Without this guard, `omit([["password"]], user)` would keep
 * `password`.
 *
 * @example
 * _guardKeys(["id", 1], { fnName: "pick" })
 * // throws "@asd14/m/pick: expected 'keys[1]' to be 'String', got 'Number'"
 */
const _guardKeys: GuardKeysFn = (keys, { fnName }) => {
  if (!Array.isArray(keys)) {
    throw new TypeError(
      `@asd14/m/${fnName}: expected 'keys' to be 'Array', got '${type(keys)}'`
    )
  }

  for (let i = 0, length = keys.length; i < length; i++) {
    if (typeof keys[i] !== "string") {
      throw new TypeError(
        `@asd14/m/${fnName}: expected 'keys[${i}]' to be 'String', got '${type(keys[i])}'`
      )
    }
  }
}

export { _guardKeys }

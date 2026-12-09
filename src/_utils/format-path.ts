// A key that reads as a property name after a dot, eg. `title` or `$id`
const IDENTIFIER = /^[$A-Z_a-z][\w$]*$/

/**
 * Format a path of keys as text that starts with `root`, eg.
 * `["todos", 0, "title"]` as `input.todos[0].title`. A key that is not an identifier gets brackets and
 * quotes, so the key `"a.b"` does not read as the keys `"a"` and `"b"`.
 *
 * @example
 * _formatPath(["todos", 0, "title"], "input")
 * // => "input.todos[0].title"
 *
 * _formatPath(["a.b", "0"], "$")
 * // => '$["a.b"]["0"]'
 */
const _formatPath = (
  path: readonly (string | number)[],
  root: string
): string => {
  let text = root

  for (const key of path) {
    if (typeof key === "number") {
      text += `[${String(key)}]`
    } else if (IDENTIFIER.test(key)) {
      text += `.${key}`
    } else {
      text += `[${JSON.stringify(key)}]`
    }
  }

  return text
}

export { _formatPath }

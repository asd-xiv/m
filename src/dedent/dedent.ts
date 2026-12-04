import { type } from "../type/type.js"

type DedentFn = (input: string) => string

/**
 * Remove the indent that all lines share, as Python's `textwrap.dedent` does.
 *
 * - An indent is the leading spaces and tabs of a line, compared as text. A
 *   tab never counts as spaces, so a tab and 4 spaces share no indent
 * - A blank or whitespace-only line does not count toward the shared indent,
 *   and becomes `""`
 * - The first line counts like any other
 * - It splits on `"\n"`, so a `"\r\n"` line keeps its `"\r"`. A blank one
 *   becomes `"\r"`
 *   - A lone `"\r"`, the line break of classic Mac OS, is text, as in Python
 *
 * `dedent` keeps the first and last line of a template string. npm's `dedent`
 * package removes them, and `m` leaves that to `trim`.
 *
 * Input is never mutated - always returns a new string.
 *
 * @param {string} input - String to dedent
 *
 * @returns {string} String without the indent that all lines share
 *
 * @example
 * dedent("    a\n      b\n    c")
 * // => "a\n  b\nc"
 *
 * dedent("    a\n\n      b")
 * // => "a\n\n  b"
 *
 * dedent("    a\n  \n    b")
 * // => "a\n\nb"
 *
 * dedent("\ta\n    b")
 * // => "\ta\n    b"
 *
 * pipe(dedent, trim({ chars: "\n" }))(`
 *     a
 *       b
 * `)
 * // => "a\n  b"
 *
 * @name dedent
 * @tag String
 *
 * @see {@link trim} to remove the line breaks at the start and end
 */
const dedent: DedentFn = input => {
  if (typeof input !== "string") {
    throw new TypeError(
      `@asd14/m/dedent: expected 'input' to be 'String', got '${type(input)}'`
    )
  }

  const lines = input.split("\n")
  let indent: string | undefined

  for (const line of lines) {
    if (line.trim() === "") continue

    let end = 0

    if (indent === undefined) {
      // The first non-blank line sets the indent to its own
      while (line[end] === " " || line[end] === "\t") end++

      indent = line.slice(0, end)
    } else {
      // Each next one cuts it to the prefix both start with
      while (end < indent.length && line[end] === indent[end]) end++

      indent = indent.slice(0, end)
    }
  }

  const indentLength = indent?.length ?? 0

  for (let i = 0, length = lines.length; i < length; i++) {
    const line = lines[i]!

    // A blank line keeps only the "\r" of a "\r\n" line ending
    if (line.trim() === "") {
      lines[i] = line.endsWith("\r") ? "\r" : ""
    } else {
      lines[i] = line.slice(indentLength)
    }
  }

  return lines.join("\n")
}

export { dedent }
export type { DedentFn }

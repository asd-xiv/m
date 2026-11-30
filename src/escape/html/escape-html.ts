import { type } from "../../type/type.js"

type EscapeHTMLFn = (input: string) => string

const CHAR_MAP: Record<string, string> = {
  '"': "&quot;",
  "&": "&amp;",
  "'": "&#39;",
  "/": "&#47;",
  "<": "&lt;",
  ">": "&gt;",
}

const HTML_SPECIAL = /["&'/<>]/g

/**
 * Escape the HTML special characters of a string, `"&'/<>`, so it can be
 * embedded as text: in element content, eg. `<p>…</p>`.
 *
 * It is not safe anywhere else:
 *
 * - an unquoted attribute value: a space starts a new attribute, eg.
 *   `<input value=${escapeHTML("x onfocus=alert(1)")}>`
 * - an event handler, eg. `onclick`: its value is code, so the text runs,
 *   eg. `alert(1)`. The browser also decodes `&#39;` back to `'` first
 * - a URL attribute, eg. `href` or `src`: `javascript:alert(1)` comes back
 *   unchanged. Allow only some schemes, eg. `https:`, and encode a part of
 *   the URL with `encodeURIComponent`
 * - the content of `<script>` or `<style>`: they decode no entities, so the
 *   text runs as code. Use `JSON.stringify` for a value in a script, and
 *   `CSS.escape` for a CSS value
 *
 * Input is never mutated - always returns a new string.
 *
 * @param {string} input - String to escape
 *
 * @returns {string} String with HTML special characters escaped
 *
 * @example
 * `<p>${escapeHTML(bio)}</p>`
 *
 * escapeHTML("<b>bold</b>")
 * // => "&lt;b&gt;bold&lt;&#47;b&gt;"
 *
 * escapeHTML("Tom & Jerry")
 * // => "Tom &amp; Jerry"
 *
 * @name escapeHTML
 * @tag String
 *
 * @see {@link escapeRegExp}
 */
const escapeHTML: EscapeHTMLFn = (input: string): string => {
  if (typeof input !== "string") {
    throw new TypeError(
      `@asd14/m/escapeHTML: expected 'input' to be 'String', got '${type(input)}'`
    )
  }

  return input.replace(HTML_SPECIAL, char => CHAR_MAP[char] as string)
}

export { escapeHTML }
export type { EscapeHTMLFn }

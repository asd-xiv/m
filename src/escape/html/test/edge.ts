import test from "tape"

import { escapeHTML } from "../escape-html.js"

// escapeHTML escapes HTML only, for text in element content. Spaces, code and
// URLs are not HTML, so they come back unchanged
test("escapeHTML - edge", t => {
  // An unquoted attribute value is not safe: the space starts a new attribute
  t.equal(
    escapeHTML("x onfocus=alert(1)"),
    "x onfocus=alert(1)",
    "given [a space and an equals sign] should [remain unchanged]"
  )

  // An event handler is not safe: its value runs as code
  t.equal(
    escapeHTML("alert(1)"),
    "alert(1)",
    "given [js code] should [remain unchanged]"
  )

  // A URL attribute is not safe: the browser runs a javascript: URL
  t.equal(
    escapeHTML("javascript:alert(1)"),
    "javascript:alert(1)",
    "given [a javascript: URL] should [remain unchanged]"
  )

  t.end()
})

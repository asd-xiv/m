import test from "tape"

import { escapeHTML } from "../escape-html.js"

test("escapeHTML - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string'
      escapeHTML(42)
    },
    /expected 'input' to be 'String', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.end()
})

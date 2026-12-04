import test from "tape"

import { dedent } from "./dedent.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { trim } from "../trim/trim.js"

test("dedent - valid", t => {
  t.equal(
    dedent("    a\n      b\n    c"),
    "a\n  b\nc",
    "given [lines that share 4 spaces] should [remove them and keep the deeper indent]"
  )

  t.equal(
    dedent("    a\n\n      b"),
    "a\n\n  b",
    "given [a blank line] should [not count it toward the shared indent]"
  )

  t.equal(
    dedent("    a\n  \n    b"),
    "a\n\nb",
    "given [a whitespace-only line] should [not count it, and make it empty]"
  )

  t.equal(
    dedent("a\n  b"),
    "a\n  b",
    "given [a first line without indent] should [count it like any other line]"
  )

  // In a map
  t.deepEqual(
    map(dedent, ["  a\n  b", "\tc"]),
    ["a\nb", "c"],
    "given [dedent as a map step] should [dedent each string]"
  )

  // In a pipe
  {
    const code = `
      if (isReady) {
        start()
      }
    `

    t.equal(
      pipe(dedent, trim({ chars: "\n" }))(code),
      "if (isReady) {\n  start()\n}",
      "given [code in an indented template string] should [remove its indent and the line breaks around it]"
    )
  }

  t.end()
})

test("dedent - edge", t => {
  t.equal(
    dedent(""),
    "",
    "given [an empty string] should [return an empty string]"
  )

  t.equal(
    dedent("  \n\t\n"),
    "\n\n",
    "given [only whitespace-only lines] should [make each empty]"
  )

  t.equal(
    dedent("\ta\n    b"),
    "\ta\n    b",
    "given [a tab and 4 spaces] should [share no indent, a tab never counts as spaces]"
  )

  t.equal(
    dedent("\t a\n\t\tb"),
    " a\n\tb",
    "given [indents that start with the same tab] should [remove only the tab]"
  )

  t.equal(
    dedent("  a\r\n  b"),
    "a\r\nb",
    "given [a \\r\\n line] should [keep its \\r]"
  )

  t.equal(
    dedent("    a\r\n\r\n  \r\n      b\r\n"),
    "a\r\n\r\n\r\n  b\r\n",
    "given [blank \\r\\n lines] should [not count them, and keep their \\r]"
  )

  t.equal(
    dedent("  a\n    b\r\n\n   \r\n  c"),
    "a\n  b\r\n\n\r\nc",
    "given [\\n and \\r\\n lines mixed] should [keep each line's own break]"
  )

  t.equal(
    dedent("  a\rx\n  b"),
    "a\rx\nb",
    "given [a lone \\r] should [read it as text, not as a line break]"
  )

  t.end()
})

test("dedent - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string'
      dedent(42)
    },
    /@asd14\/m\/dedent: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... 'TemplateStringsArray' is not assignable to ... type 'string'
    () => dedent`  a`,
    /@asd14\/m\/dedent: expected 'input' to be 'String', got 'Array'/,
    "given [dedent as a template tag] should [throw TypeError]"
  )

  t.end()
})

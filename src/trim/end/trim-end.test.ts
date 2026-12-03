import test from "tape"

import { trimEnd } from "./trim-end.js"
import { map } from "../../map/map.js"

test("trimEnd - uncurried", t => {
  t.equal(
    trimEnd("\n /lorem/ \t"),
    "\n /lorem/",
    "given [an input] should [remove whitespace from the end only]"
  )

  t.equal(
    trimEnd({ chars: "/" }, "/usr/local/"),
    "/usr/local",
    "given [options and an input] should [remove chars from the end only]"
  )

  t.end()
})

test("trimEnd - curried", t => {
  t.equal(
    trimEnd({ chars: "/" })("/usr/local/"),
    "/usr/local",
    "given [options only] should [return a step that takes the input]"
  )

  t.deepEqual(
    map(trimEnd, ["  a  ", " b "]),
    ["  a", " b"],
    "given [trimEnd as a map step] should [trim each string]"
  )

  t.end()
})

test("trimEnd - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimEnd(42)
    },
    /@asd14\/m\/trimEnd: expected 'input' to be 'String' or 'Object', got 'Number'/,
    "given [a number as only argument] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimEnd()
    },
    /@asd14\/m\/trimEnd: expected 'input' to be 'String' or 'Object', got 'Undefined'/,
    "given [no argument] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimEnd("-", "-a-")
    },
    /@asd14\/m\/trimEnd: expected 'options' to be 'Object', got 'String'/,
    "given [a string as options] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimEnd({ chars: 42 })
    },
    /@asd14\/m\/trimEnd: expected 'options.chars' to be 'String', got 'Number'/,
    "given [a number as chars, curried] should [throw before it gets the input]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimEnd({})(42)
    },
    /@asd14\/m\/trimEnd: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.end()
})

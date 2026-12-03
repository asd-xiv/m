import test from "tape"

import { trimStart } from "./trim-start.js"
import { map } from "../../map/map.js"

test("trimStart - uncurried", t => {
  t.equal(
    trimStart("\n /lorem/ \t"),
    "/lorem/ \t",
    "given [an input] should [remove whitespace from the start only]"
  )

  t.equal(
    trimStart({ chars: "/" }, "/usr/local/"),
    "usr/local/",
    "given [options and an input] should [remove chars from the start only]"
  )

  t.end()
})

test("trimStart - curried", t => {
  t.equal(
    trimStart({ chars: "/" })("/usr/local/"),
    "usr/local/",
    "given [options only] should [return a step that takes the input]"
  )

  t.deepEqual(
    map(trimStart, ["  a  ", " b "]),
    ["a  ", "b "],
    "given [trimStart as a map step] should [trim each string]"
  )

  t.end()
})

test("trimStart - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimStart(42)
    },
    /@asd14\/m\/trimStart: expected 'input' to be 'String' or 'Object', got 'Number'/,
    "given [a number as only argument] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimStart()
    },
    /@asd14\/m\/trimStart: expected 'input' to be 'String' or 'Object', got 'Undefined'/,
    "given [no argument] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimStart("-", "-a-")
    },
    /@asd14\/m\/trimStart: expected 'options' to be 'Object', got 'String'/,
    "given [a string as options] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimStart({ chars: 42 })
    },
    /@asd14\/m\/trimStart: expected 'options.chars' to be 'String', got 'Number'/,
    "given [a number as chars, curried] should [throw before it gets the input]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trimStart({})(42)
    },
    /@asd14\/m\/trimStart: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.end()
})

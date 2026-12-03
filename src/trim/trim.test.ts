import test from "tape"

import { trim } from "./trim.js"
import { map } from "../map/map.js"

test("trim - uncurried", t => {
  t.equal(
    trim("\n /lorem/ \t"),
    "/lorem/",
    "given [an input] should [remove whitespace from both ends]"
  )

  t.equal(
    trim({ chars: "/" }, "/usr/local/"),
    "usr/local",
    "given [options and an input] should [remove chars from both ends]"
  )

  t.end()
})

test("trim - curried", t => {
  t.equal(
    trim({ chars: "/" })("/usr/local/"),
    "usr/local",
    "given [options only] should [return a step that takes the input]"
  )

  t.deepEqual(
    map(trim, ["  a  ", " b "]),
    ["a", "b"],
    "given [trim as a map step] should [trim each string]"
  )

  t.end()
})

test("trim - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trim(42)
    },
    /@asd14\/m\/trim: expected 'input' to be 'String' or 'Object', got 'Number'/,
    "given [a number as only argument] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trim()
    },
    /@asd14\/m\/trim: expected 'input' to be 'String' or 'Object', got 'Undefined'/,
    "given [no argument] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trim("-", "-a-")
    },
    /@asd14\/m\/trim: expected 'options' to be 'Object', got 'String'/,
    "given [a string as options] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trim({ chars: 42 })
    },
    /@asd14\/m\/trim: expected 'options.chars' to be 'String', got 'Number'/,
    "given [a number as chars, curried] should [throw before it gets the input]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      trim({})(42)
    },
    /@asd14\/m\/trim: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.end()
})

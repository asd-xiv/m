import test from "tape"

import { ceil } from "./ceil.js"

test("ceil - valid", t => {
  t.equal(ceil(2.1), 3, "given [a positive number] should [round it up]")
  t.equal(
    ceil(-2.7),
    -2,
    "given [a negative number] should [round it toward +Infinity]"
  )

  t.end()
})

test("ceil - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      ceil("1.5")
    },
    /@asd14\/m\/ceil: expected 'input' to be 'Number' or 'Object', got 'String'/,
    "given [a string] should [throw a TypeError that names ceil]"
  )

  t.end()
})

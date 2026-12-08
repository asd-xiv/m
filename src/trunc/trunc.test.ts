import test from "tape"

import { trunc } from "./trunc.js"

test("trunc - valid", t => {
  t.equal(trunc(2.7), 2, "given [a positive number] should [drop its decimals]")
  t.equal(
    trunc(-2.7),
    -2,
    "given [a negative number] should [drop its decimals toward zero]"
  )

  t.end()
})

test("trunc - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      trunc("1.5")
    },
    /@asd14\/m\/trunc: expected 'input' to be 'Number' or 'Object', got 'String'/,
    "given [a string] should [throw a TypeError that names trunc]"
  )

  t.end()
})

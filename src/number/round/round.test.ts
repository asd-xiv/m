import test from "tape"

import { round } from "./round.js"

test("round - valid", t => {
  t.equal(round(2.5), 3, "given [a half] should [round it toward +Infinity]")
  t.equal(
    round(-2.5),
    -2,
    "given [a negative half] should [round it toward +Infinity]"
  )

  t.end()
})

test("round - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      round("1.5")
    },
    /@asd14\/m\/round: expected 'input' to be 'Number' or 'Object', got 'String'/,
    "given [a string] should [throw a TypeError that names round]"
  )

  t.end()
})

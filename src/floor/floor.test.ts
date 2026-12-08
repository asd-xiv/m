import test from "tape"

import { floor } from "./floor.js"

test("floor - valid", t => {
  t.equal(floor(2.9), 2, "given [a positive number] should [round it down]")
  t.equal(
    floor(-2.1),
    -3,
    "given [a negative number] should [round it toward -Infinity]"
  )

  t.end()
})

test("floor - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      floor("1.5")
    },
    /@asd14\/m\/floor: expected 'input' to be 'Number' or 'Object', got 'String'/,
    "given [a string] should [throw a TypeError that names floor]"
  )

  t.end()
})

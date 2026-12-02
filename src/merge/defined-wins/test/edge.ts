import test from "tape"

import { definedWins } from "../defined-wins.js"

test("definedWins - edge", t => {
  t.equal(
    definedWins<number | null>(3000, null),
    null,
    "given [a null right] should [return null, only undefined counts as missing]"
  )

  t.ok(
    Number.isNaN(definedWins(3000, Number.NaN)),
    "given [a NaN right] should [return NaN]"
  )

  t.equal(
    definedWins<string | undefined>(undefined, undefined),
    undefined,
    "given [both undefined] should [return undefined]"
  )

  t.end()
})

import test from "tape"

import { definedWins } from "../defined-wins.js"

test("definedWins - valid", t => {
  t.equal(
    definedWins(3000, 8080),
    8080,
    "given [a defined right] should [return right]"
  )

  t.equal(
    definedWins(3000, undefined),
    3000,
    "given [an undefined right] should [return left]"
  )

  t.end()
})

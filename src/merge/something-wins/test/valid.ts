import test from "tape"

import { somethingWins } from "../something-wins.js"

test("somethingWins - valid", t => {
  t.equal(
    somethingWins(3000, 8080),
    8080,
    "given [a right that is something] should [return right]"
  )

  t.equal(
    somethingWins(3000, undefined),
    3000,
    "given [an undefined right] should [return left]"
  )

  t.end()
})

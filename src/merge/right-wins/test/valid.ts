import test from "tape"

import { rightWins } from "../right-wins.js"

test("rightWins - valid", t => {
  t.equal(
    rightWins("grid", "guides"),
    "guides",
    "given [a right] should [return it]"
  )

  t.equal(
    rightWins("grid", undefined),
    undefined,
    "given [an undefined right] should [return undefined]"
  )

  t.end()
})

import test from "tape"

import { somethingWins } from "../something-wins.js"

test("somethingWins - edge", t => {
  t.equal(
    somethingWins<number | null>(3000, null),
    3000,
    "given [a null right] should [return left, so a null in a JSON patch keeps the base value]"
  )

  t.equal(
    somethingWins(3000, Number.NaN),
    3000,
    "given [a NaN right] should [return left]"
  )

  t.deepEqual(
    [somethingWins(1, 0), somethingWins("a", ""), somethingWins(true, false)],
    [0, "", false],
    "given [0, an empty string or false] should [return right, they are something]"
  )

  t.end()
})

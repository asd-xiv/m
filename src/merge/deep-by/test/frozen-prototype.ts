import test from "tape"

import { definedWins } from "../../defined-wins/defined-wins.js"
import { mergeDeepBy } from "../merge-deep-by.js"

// An app can freeze Object.prototype to stop pollution. An assignment to a key
// the prototype has, eg. `constructor`, then throws. This file runs in its own
// process, so the freeze reaches no other test
Object.freeze(Object.prototype)

test("mergeDeepBy - frozen Object.prototype", t => {
  t.deepEqual(
    mergeDeepBy(
      definedWins,
      { a: { b: 1 } },
      JSON.parse(
        '{ "constructor": "admin", "a": { "toString": "x" } }'
      ) as never
    ),
    { a: { b: 1, toString: "x" }, constructor: "admin" },
    "given [keys of a frozen Object.prototype in the patch] should [set own keys, not throw]"
  )

  t.deepEqual(
    mergeDeepBy(
      definedWins,
      JSON.parse('{ "constructor": "user", "a": 1 }') as Record<
        string,
        unknown
      >,
      { a: 2 }
    ),
    { constructor: "user", a: 2 },
    "given [a constructor key in the base] should [copy it, not throw]"
  )

  t.end()
})

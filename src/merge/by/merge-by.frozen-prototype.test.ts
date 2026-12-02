import test from "tape"

import { mergeBy } from "./merge-by.js"
import { definedWins } from "../defined-wins/defined-wins.js"

// An app can freeze Object.prototype to stop pollution. An assignment to a key
// the prototype has, eg. `constructor`, then throws. This file runs in its own
// process, so the freeze reaches no other test
Object.freeze(Object.prototype)

test("mergeBy - frozen Object.prototype", t => {
  t.deepEqual(
    mergeBy(
      definedWins,
      JSON.parse('{ "constructor": "user", "a": 1 }') as Record<
        string,
        unknown
      >,
      JSON.parse('{ "toString": "x", "a": 2 }') as Record<string, unknown>
    ),
    { constructor: "user", a: 2, toString: "x" },
    "given [keys of a frozen Object.prototype in a and b] should [set own keys, not throw]"
  )

  t.end()
})

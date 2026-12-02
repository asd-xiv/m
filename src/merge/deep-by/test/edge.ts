import test from "tape"

import { definedWins } from "../../defined-wins/defined-wins.js"
import { rightWins } from "../../right-wins/right-wins.js"
import type { PickStrategy } from "../../types/strategy.js"
import { mergeDeepBy } from "../merge-deep-by.js"

test("mergeDeepBy - edge", t => {
  t.deepEqual(
    mergeDeepBy(definedWins, { mode: "view" }, { mode: undefined }),
    { mode: "view" },
    "given [undefined in the patch] should [pass it to the strategy, which keeps the base value]"
  )

  t.deepEqual(
    mergeDeepBy(
      { strategy: definedWins, fields: { mode: rightWins } },
      { mode: "view" },
      { mode: undefined }
    ),
    { mode: undefined },
    "given [undefined in the patch and a field strategy that returns it] should [write undefined]"
  )

  t.deepEqual(
    mergeDeepBy(definedWins, { tags: ["a", "b"] }, { tags: ["c"] }),
    { tags: ["c"] },
    "given [an array in the patch] should [pass it whole to the strategy, never by index]"
  )

  {
    const date = new Date(0)
    const merged = mergeDeepBy(definedWins, { at: new Date(1) }, { at: date })

    t.equal(
      merged.at,
      date,
      "given [a Date in the patch] should [pass it to the strategy as a value, and keep its reference]"
    )
  }

  {
    const patch = Object.create(null) as Record<string, unknown>

    patch["zoom"] = 2

    t.deepEqual(
      mergeDeepBy(
        definedWins,
        { camera: { x: 0, zoom: 1 } },
        { camera: patch }
      ),
      { camera: { x: 0, zoom: 2 } },
      "given [an Object.create(null) object] should [walk it as a plain object]"
    )
  }

  {
    const base = { camera: { zoom: 1 }, panels: { isOpen: false } }
    const merged = mergeDeepBy(definedWins, base, { camera: { zoom: 2 } })

    t.equal(
      merged.panels,
      base.panels,
      "given [a subtree the patch leaves out] should [keep its reference]"
    )
  }

  {
    type State = Readonly<{ camera: Readonly<{ zoom: number }> }>

    // Annotated: Object.freeze keeps literal types, eg. `zoom: 1`, and a patch
    // of `zoom: 2` would not type-check against them
    const base: State = Object.freeze({ camera: Object.freeze({ zoom: 1 }) })
    const patch: State = Object.freeze({ camera: Object.freeze({ zoom: 2 }) })

    mergeDeepBy(definedWins, base, patch)

    t.deepEqual(
      [base, patch],
      [{ camera: { zoom: 1 } }, { camera: { zoom: 2 } }],
      "given [frozen inputs] should [leave both unchanged]"
    )
  }

  {
    const argumentCounts: number[] = []
    // A spy that counts its arguments. `Math.max` as a strategy would read a
    // third argument too, as `parseInt` reads the index in `map`
    const spy = ((...values: unknown[]) => {
      argumentCounts.push(values.length)

      return values[1] ?? values[0]
    }) as PickStrategy

    mergeDeepBy(
      spy,
      { camera: { zoom: 1 }, mode: "view" },
      {
        camera: { zoom: 2 },
        mode: "edit",
      }
    )

    t.deepEqual(
      argumentCounts,
      [2, 2],
      "given [a strategy] should [call it with left and right only]"
    )
  }

  {
    const fields: Record<string, unknown> = {}

    fields["camera"] = fields

    t.deepEqual(
      mergeDeepBy(
        { strategy: definedWins, fields },
        { camera: { zoom: 1 } },
        { camera: { zoom: 2 } }
      ),
      { camera: { zoom: 2 } },
      "given [fields that contain themselves] should [guard each entry once, and merge]"
    )
  }

  {
    const base: Record<string, unknown> = { camera: { zoom: 1 } }

    Object.defineProperty(base, "internal", {
      value: { token: "secret" },
      enumerable: false,
    })

    t.deepEqual(
      mergeDeepBy(definedWins, base, { internal: {} }),
      { camera: { zoom: 1 }, internal: {} },
      "given [a non-enumerable key of the base] should [pass left as undefined, and keep its value out of the result]"
    )
  }

  {
    const inherited = Object.prototype as Record<string, unknown>

    inherited["fields"] = "polluted"

    try {
      t.deepEqual(
        mergeDeepBy({ strategy: definedWins }, { a: 1 }, { a: 2 }),
        { a: 2 },
        "given [a fields key on Object.prototype] should [read own options only]"
      )
    } finally {
      delete inherited["fields"]
    }
  }

  {
    // A saved session: its own "__proto__" key comes back from JSON.parse
    const base = JSON.parse(
      '{ "a": 1, "__proto__": { "isAdmin": true } }'
    ) as Record<string, unknown>
    const merged = mergeDeepBy(definedWins, base, { a: 2 })

    t.deepEqual(
      [
        Object.keys(merged),
        Object.getPrototypeOf(merged) === Object.prototype,
        "isAdmin" in merged,
      ],
      [["a", "__proto__"], true, false],
      "given [a __proto__ key in the base] should [keep it an own key, and keep the prototype]"
    )
  }

  {
    const base = {
      settings: JSON.parse(
        '{ "step": 1, "__proto__": { "isAdmin": true } }'
      ) as Record<string, unknown>,
    }
    const merged = mergeDeepBy(definedWins, base, { settings: { step: 2 } })

    t.deepEqual(
      [
        Object.keys(merged.settings),
        Object.getPrototypeOf(merged.settings) === Object.prototype,
      ],
      [["step", "__proto__"], true],
      "given [a __proto__ key in a nested base object] should [keep it an own key]"
    )
  }

  {
    const merged = mergeDeepBy(
      definedWins,
      { a: 1 },
      JSON.parse('{ "constructor": "admin" }') as never
    )

    t.deepEqual(
      [
        Object.hasOwn(merged, "constructor"),
        Object.getPrototypeOf(merged) === Object.prototype,
      ],
      [true, true],
      "given [a constructor key in the patch] should [set an own key]"
    )
  }

  {
    const tag = Symbol("tag")
    const merged = mergeDeepBy(
      definedWins,
      { [tag]: "base", camera: { zoom: 1 } },
      { camera: { zoom: 2 } }
    )

    t.equal(
      merged[tag],
      "base",
      "given [a symbol key in the base] should [keep it, as mergeBy does]"
    )
  }

  {
    const polluted = JSON.parse(
      '{ "__proto__": { "polluted": true } }'
    ) as Record<string, unknown>
    const merged = mergeDeepBy(definedWins, { a: 1 }, polluted)

    t.deepEqual(
      [Object.keys(merged), Object.getPrototypeOf(merged) === Object.prototype],
      [["a", "__proto__"], true],
      "given [a __proto__ key in the patch] should [keep it an own key]"
    )
  }

  {
    const base: Record<string, unknown> = { a: { b: 1 } }
    const patch: Record<string, unknown> = { a: { b: 2 } }

    ;(base["a"] as Record<string, unknown>)["self"] = base
    ;(patch["a"] as Record<string, unknown>)["self"] = patch

    const merged = mergeDeepBy(definedWins, base, patch)

    t.equal(
      (merged["a"] as Record<string, unknown>)["self"],
      patch,
      "given [a base and a patch that both contain themselves] should [stop the walk at the cycle, and pass it to the strategy]"
    )
  }

  t.end()
})

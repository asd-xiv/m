import test from "tape"

import { definedWins } from "../../defined-wins/defined-wins.js"
import { rightWins } from "../../right-wins/right-wins.js"
import { mergeDeepBy } from "../merge-deep-by.js"

type Layer = { id: string; color?: string }

const byId = (left: Layer[], right: Layer[] | undefined): Layer[] =>
  right === undefined
    ? left
    : left.map(layer => right.find(next => next.id === layer.id) ?? layer)

const defaults = {
  camera: { x: 0, y: 0, zoom: 1 },
  mode: "view",
  selectedId: "grid" as string | undefined,
  settings: {
    layers: [
      { id: "grid", color: "red" },
      { id: "guides", color: "red" },
    ] as Layer[],
    step: 0.2,
  },
  panels: { isDebugOpen: false, isHelpOpen: false },
}

test("mergeDeepBy - valid", t => {
  t.deepEqual(
    mergeDeepBy(definedWins, defaults, {
      camera: { zoom: 2 },
      panels: { isDebugOpen: true },
    }),
    {
      camera: { x: 0, y: 0, zoom: 2 },
      mode: "view",
      selectedId: "grid",
      settings: defaults.settings,
      panels: { isDebugOpen: true, isHelpOpen: false },
    },
    "given [a patch at two depths] should [keep the base values it leaves out, at each depth]"
  )

  t.deepEqual(
    mergeDeepBy(definedWins, defaults)({ mode: "edit" }),
    mergeDeepBy(definedWins, defaults, { mode: "edit" }),
    "given [the curried form] should [return the same as the full call]"
  )

  t.deepEqual(
    mergeDeepBy({ strategy: definedWins }, defaults, { camera: { zoom: 2 } }),
    mergeDeepBy(definedWins, defaults, { camera: { zoom: 2 } }),
    "given [a strategy function] should [work as { strategy: fn }]"
  )

  t.deepEqual(
    mergeDeepBy(definedWins, defaults, {}),
    defaults,
    "given [an empty patch] should [return a copy of the base]"
  )

  t.deepEqual(
    mergeDeepBy(
      { strategy: definedWins, fields: { selectedId: rightWins } },
      defaults,
      { selectedId: undefined }
    ).selectedId,
    undefined,
    "given [a field strategy for a key] should [let it decide that key]"
  )

  t.deepEqual(
    mergeDeepBy(
      { strategy: definedWins, fields: { settings: { layers: byId } } },
      defaults,
      { settings: { layers: [{ id: "guides", color: "blue" }] } }
    ).settings,
    {
      layers: [
        { id: "grid", color: "red" },
        { id: "guides", color: "blue" },
      ],
      step: 0.2,
    },
    "given [a field strategy two levels deep] should [let it decide that key, and walk the rest]"
  )

  {
    const camera = { x: 5, y: 5, zoom: 3 }

    // A walk into camera would build a new object, so the same reference
    // proves the field strategy got it whole
    t.equal(
      mergeDeepBy(
        { strategy: definedWins, fields: { camera: definedWins } },
        defaults,
        { camera }
      ).camera,
      camera,
      "given [a field strategy for an object] should [pass it the whole object, and stop the walk]"
    )
  }

  t.end()
})

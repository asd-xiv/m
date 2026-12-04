import { describe, expect, test } from "tstyche"

import { mergeDeepBy } from "./merge-deep-by.js"
import type { MergeDeepByFields, MergeDeepByPatch } from "./merge-deep-by.js"
import type { PlainObject } from "../../../types/object.js"
import { defaultTo } from "../../default-to/default-to.js"
import { definedWins } from "../defined-wins/defined-wins.js"
import { rightWins } from "../right-wins/right-wins.js"
import type { PickStrategy } from "../types/strategy.js"

type Camera = { x: number; y: number; zoom: number }
type Layer = { id: string; color?: string }
type Settings = { layers: Layer[]; step: number }
type Panels = { isDebugOpen: boolean; isHelpOpen: boolean }
type EditorState = {
  camera: Camera
  mode: "view" | "edit"
  selectedId: string | undefined
  settings: Settings
  panels: Panels
}

declare const defaults: EditorState

const byId = (left: Layer[], right: Layer[] | undefined): Layer[] =>
  right === undefined
    ? left
    : left.map(layer => right.find(next => next.id === layer.id) ?? layer)

describe("mergeDeepBy", () => {
  test("mergeDeepBy - uncurried", () => {
    // given [a partial patch at any depth] should [return the base's type]
    {
      expect(
        mergeDeepBy(definedWins, defaults, {
          camera: { zoom: 2 },
          panels: { isDebugOpen: true },
        })
      ).type.toBe<EditorState>()
    }

    // given [an inline strategy] should [type it as a PickStrategy]
    {
      expect(
        mergeDeepBy(
          (left, right) => (right === undefined ? left : right),
          defaults,
          { mode: "edit" }
        )
      ).type.toBe<EditorState>()
    }

    // given [fields] should [return the base's type]
    {
      expect(
        mergeDeepBy(
          {
            strategy: definedWins,
            fields: { selectedId: rightWins, settings: { layers: byId } },
          },
          defaults,
          { selectedId: undefined, settings: { layers: [{ id: "grid" }] } }
        )
      ).type.toBe<EditorState>()
    }

    // given [rightWins for a key in fields] should [type that key as its type or undefined]
    {
      const state = mergeDeepBy(
        { strategy: definedWins, fields: { mode: rightWins } },
        defaults,
        { mode: undefined }
      )

      expect(state.mode).type.toBe<"view" | "edit" | undefined>()
      expect<EditorState>().type.not.toBeAssignableFrom(state)
    }

    // given [a strategy in fields that returns another type] should [type that key as its type or the returned type]
    {
      const state = mergeDeepBy(
        {
          strategy: definedWins,
          fields: {
            settings: {
              step: (left: number, right: number | undefined) =>
                `${right ?? left}px`,
            },
          },
        },
        defaults,
        { settings: { step: 2 } }
      )

      expect(state.settings.step).type.toBe<number | string>()
      expect(state.settings.layers).type.toBe<Layer[]>()
    }

    // given [a strategy in fields for an object] should [take the whole value]
    {
      const toState = mergeDeepBy(
        { strategy: definedWins, fields: { camera: definedWins } },
        defaults
      )

      expect(
        toState({ camera: { x: 0, y: 0, zoom: 2 } })
      ).type.toBe<EditorState>()

      // @ts-expect-error Type '{ zoom: number; }' is missing the following properties from type 'Camera': x, y
      toState({ camera: { zoom: 2 } })
    }

    // given [a strategy in fields] should [accept undefined in the patch at its key]
    {
      const toState = mergeDeepBy(
        { strategy: definedWins, fields: { settings: { layers: byId } } },
        defaults
      )

      expect(
        toState({ settings: { layers: undefined } })
      ).type.toBe<EditorState>()
    }

    // given [a key typed by an interface] should [take the whole value]
    {
      interface Viewport {
        width: number
        height: number
      }

      const base: { viewport: Viewport } = { viewport: { width: 1, height: 1 } }

      expect(
        mergeDeepBy(definedWins, base, { viewport: { width: 2, height: 1 } })
      ).type.toBe<{ viewport: Viewport }>()

      // @ts-expect-error Property 'height' is missing in type '{ width: number; }' but required in type 'Viewport'
      mergeDeepBy(definedWins, base, { viewport: { width: 2 } })
    }

    // given [a curried function as the strategy] should [return PlainObject]
    {
      expect(
        mergeDeepBy(defaultTo, defaults, { mode: "edit" })
      ).type.toBe<PlainObject>()
    }

    // given [a strategy typed any] should [return PlainObject]
    {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment -- the test checks that a strategy typed any loses the base's type
      const anyStrategy = definedWins as any

      expect(
        mergeDeepBy(anyStrategy, defaults, { mode: "edit" })
      ).type.toBe<PlainObject>()
    }

    // given [a curried function in fields] should [type its key as unknown]
    {
      const state = mergeDeepBy(
        { strategy: definedWins, fields: { mode: defaultTo } },
        defaults,
        { mode: "edit" }
      )

      expect(state.mode).type.toBe<unknown>()
    }

    // given [a dictionary] should [take each entry whole]
    {
      type Layer = { id: string; color: string }
      const base: { layers: Record<string, Layer> } = {
        layers: { grid: { id: "grid", color: "blue" } },
      }

      expect(
        mergeDeepBy(definedWins, base, {
          layers: { guides: { id: "guides", color: "red" } },
        })
      ).type.toBe<{ layers: Record<string, Layer> }>()

      mergeDeepBy(definedWins, base, {
        // @ts-expect-error Property 'id' is missing in type '{ color: string; }' but required in type 'Layer'
        layers: { guides: { color: "red" } },
      })
    }

    // given [a union of objects] should [take a whole member]
    {
      type Shape =
        { kind: "circle"; radius: number } | { kind: "square"; side: number }
      const base: { shape: Shape } = { shape: { kind: "circle", radius: 2 } }

      expect(
        mergeDeepBy(definedWins, base, { shape: { kind: "square", side: 1 } })
      ).type.toBe<{ shape: Shape }>()

      // @ts-expect-error Type '{ kind: "square"; }' is not assignable to type '...'
      mergeDeepBy(definedWins, base, { shape: { kind: "square" } })
    }

    // given [fields declared before the call] should [take a patch of MergeDeepByPatch<T, typeof fields>]
    {
      const FIELDS = {
        selectedId: rightWins,
        settings: { layers: byId },
      } satisfies MergeDeepByFields<EditorState>

      type EditorPatch = MergeDeepByPatch<EditorState, typeof FIELDS>

      expect<EditorPatch>().type.toBeAssignableFrom({ camera: { zoom: 2 } })
      expect<EditorPatch>().type.not.toBeAssignableFrom({
        camera: { zoom: "2" },
      })
      expect(
        mergeDeepBy({ strategy: definedWins, fields: FIELDS }, defaults)
      ).type.toBe<(patch: EditorPatch) => EditorState>()
    }
  })

  test("mergeDeepBy - curried", () => {
    // given [the curried form] should [return a step that takes the patch]
    {
      const toState = mergeDeepBy(definedWins, defaults)

      expect(toState({ camera: { zoom: 2 } })).type.toBe<EditorState>()
      expect(toState({})).type.toBe<EditorState>()
    }
  })

  test("mergeDeepBy - invalid input", () => {
    // given [a patch value of the wrong type] should [reject it]
    {
      // @ts-expect-error Type 'string' is not assignable to type 'number'
      mergeDeepBy(definedWins, defaults, { camera: { zoom: "2" } })

      // TS 6: Type '"edits"' is not assignable to type '"view" | "edit" | undefined'
      // TS 7: Type '"edits"' is not assignable to type '"edit" | "view" | undefined'
      // @ts-expect-error Type '"edits"' is not assignable to type ... Did you mean '"edit"'?
      mergeDeepBy(definedWins, defaults, { mode: "edits" })
    }

    // given [an array item without its required key] should [reject it]
    {
      mergeDeepBy(definedWins, defaults, {
        // @ts-expect-error Property 'id' is missing in type '{ color: string; }' but required in type 'Layer'
        settings: { layers: [{ color: "red" }] },
      })
    }

    // given [a key the base lacks] should [reject it]
    {
      // @ts-expect-error ... 'cameras' does not exist in type 'MergeDeepByPatch<EditorState, undefined>'. Did you mean to write 'camera'?
      mergeDeepBy(definedWins, defaults, { cameras: { zoom: 2 } })
    }

    // given [a key in fields that the base lacks] should [reject it]
    {
      mergeDeepBy(
        // @ts-expect-error ... 'cameras' does not exist in type 'MergeDeepByFields<EditorState>'. Did you mean to write 'camera'?
        { strategy: definedWins, fields: { cameras: definedWins } },
        defaults
      )
    }

    // given [a field strategy whose right side has another type] should [reject it]
    {
      mergeDeepBy(
        {
          strategy: definedWins,
          // @ts-expect-error Type '(_left: number, right: string) => string' is not assignable to type 'FieldStrategy<number>'
          fields: { camera: { zoom: (_left: number, right: string) => right } },
        },
        defaults
      )
    }

    // given [an object in fields at a key whose value is an array] should [reject it]
    {
      mergeDeepBy(
        {
          strategy: definedWins,
          // @ts-expect-error ... 'id' does not exist in type 'FieldStrategy<Layer[]>'
          fields: { settings: { layers: { id: rightWins } } },
        },
        defaults
      )
    }

    // given [a strategy that builds a new value] should [reject it as the default]
    {
      // @ts-expect-error Type 'number' is not assignable to type 'V'
      const always42: PickStrategy = () => 42

      expect(always42).type.toBe<PickStrategy>()

      // TS 6: … to parameter of type 'PickStrategy | MergeDeepByOptions<undefined>'
      // TS 7: … to parameter of type 'MergeDeepByOptions<undefined> | PickStrategy'
      // @ts-expect-error Argument of type '(left: number, right: number) => number' is not assignable to parameter of type '...'
      mergeDeepBy((left: number, right: number) => left + right, defaults, {})
    }

    // given [an argument that is not an object] should [reject it]
    {
      // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'PlainObject'
      mergeDeepBy(definedWins, 42)

      // @ts-expect-error Type '42' has no properties in common with type 'MergeDeepByPatch<EditorState, undefined>'
      mergeDeepBy(definedWins, defaults)(42)

      // TS 6: … to parameter of type 'PickStrategy | MergeDeepByOptions<undefined>'
      // TS 7: … to parameter of type 'MergeDeepByOptions<undefined> | PickStrategy'
      // @ts-expect-error Argument of type 'number' is not assignable to parameter of type '...'
      mergeDeepBy(42, defaults)
    }
  })
})

import test from "tape"

import { definedWins } from "../../defined-wins/defined-wins.js"
import { mergeDeepBy } from "../merge-deep-by.js"

test("mergeDeepBy - invalid", t => {
  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'PickStrategy | MergeDeepByOptions<undefined>'
    () => mergeDeepBy(42, {}, {}),
    /@asd14\/m\/mergeDeepBy: expected 'options' to be 'Function' or 'Object', got 'Number'/,
    "given [options that are neither a function nor an object] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '{ fields: {}; }' is not assignable to ... type 'PickStrategy | MergeDeepByOptions<undefined>'
    () => mergeDeepBy({ fields: {} }, {}, {}),
    /expected 'options.strategy' to be 'Function', got 'Undefined'/,
    "given [options without a strategy] should [throw TypeError]"
  )

  t.throws(
    // The type accepts an array as `fields`, so only the guard stops it
    () => mergeDeepBy({ strategy: definedWins, fields: [] }, {}, {}),
    /expected 'options.fields' to be 'Object', got 'Array'/,
    "given [fields that are not an object] should [throw TypeError]"
  )

  t.throws(
    () =>
      mergeDeepBy(
        // @ts-expect-error ... type 'number' is not assignable to ... type 'FieldStrategy<number>'
        { strategy: definedWins, fields: { camera: { zoom: 42 } } },
        { camera: { zoom: 1 } }
      ),
    /expected 'options.fields.camera.zoom' to be 'Function' or 'Object', got 'Number'/,
    "given [a value in fields that is neither a strategy nor an object] should [throw TypeError before it gets a patch, and name the path]"
  )

  {
    const fields = { account: { profile: definedWins } }
    const base = { account: { profile: "user" } }

    // The types reject each of these values, so only unchecked data has them, eg.
    // a JSON body or a saved session
    t.throws(
      () =>
        mergeDeepBy(
          { strategy: definedWins, fields },
          base,
          JSON.parse('{ "account": [] }') as never
        ),
      /expected 'patch.account' to be 'Object', got 'Array'/,
      "given [an array in the patch at a key with an object in fields] should [throw TypeError]"
    )

    t.throws(
      () =>
        mergeDeepBy(
          { strategy: definedWins, fields },
          base,
          JSON.parse('{ "account": null }') as never
        ),
      /expected 'patch.account' to be 'Object', got 'Null'/,
      "given [null in the patch at a key with an object in fields] should [throw TypeError]"
    )

    t.throws(
      () =>
        mergeDeepBy(
          { strategy: definedWins, fields },
          JSON.parse('{ "account": null }') as typeof base,
          { account: { profile: "admin" } }
        ),
      /expected 'base.account' to be 'Object', got 'Null'/,
      "given [null in the base at a key with an object in fields] should [throw TypeError]"
    )

    t.throws(
      () =>
        mergeDeepBy(
          { strategy: definedWins, fields: { a: { b: { c: definedWins } } } },
          { a: { b: { c: 1 } } },
          JSON.parse('{ "a": { "b": 2 } }') as never
        ),
      /expected 'patch.a.b' to be 'Object', got 'Number'/,
      "given [a wrong value two levels deep] should [name its path]"
    )
  }

  t.throws(
    // @ts-expect-error ... type 'null' is not assignable to ... type 'PlainObject'
    () => mergeDeepBy(definedWins, null, {}),
    /expected 'base' to be 'Object', got 'Null'/,
    "given [a base that is not a plain object] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error Type 'never[]' has no properties in common with type 'MergeDeepByPatch<{ a: number; }, undefined>'
    () => mergeDeepBy(definedWins, { a: 1 })([]),
    /expected 'patch' to be 'Object', got 'Array'/,
    "given [a patch that is not a plain object] should [throw TypeError]"
  )

  t.end()
})

import test from "tape"

import { mergeBy } from "./merge-by.js"
import { somethingWins } from "../something-wins/something-wins.js"

test("mergeBy - uncurried", t => {
  t.deepEqual(
    mergeBy(
      somethingWins,
      { port: 3000, host: "localhost", debug: false },
      { port: undefined, host: "0.0.0.0", debug: undefined }
    ),
    { port: 3000, host: "0.0.0.0", debug: false },
    "given [somethingWins strategy, uncurried] should [keep defined values from either side]"
  )

  t.deepEqual(
    mergeBy(
      (left: unknown, right: unknown) =>
        Math.max(left as number, right as number),
      { a: 1, b: 10 },
      { a: 5, b: 3 }
    ),
    { a: 5, b: 10 },
    "given [max strategy] should [take the larger value per key]"
  )

  {
    const argumentCounts: number[] = []

    mergeBy(
      (...values: unknown[]) => {
        argumentCounts.push(values.length)

        return values[1]
      },
      { name: "app", port: 3000 },
      { name: "app2", port: 8080 }
    )

    // If mergeBy passed the key as a third argument, `Math.max` would read it
    // as a number, as `parseInt` reads the index in `map`
    t.deepEqual(
      argumentCounts,
      [2, 2],
      "given [a strategy] should [call it with left and right only]"
    )
  }

  t.deepEqual(
    mergeBy(
      (left: unknown, right: unknown) =>
        Math.max((left ?? right) as number, right as number),
      { a: 1 },
      { a: 5, b: 3 }
    ),
    { a: 5, b: 3 },
    "given [a key only in b] should [call the strategy with left undefined]"
  )

  t.deepEqual(
    mergeBy(somethingWins, { a: 1, b: 2 }, { b: 3 }),
    { a: 1, b: 3 },
    "given [a key only in a] should [keep it without calling the strategy]"
  )

  t.deepEqual(
    mergeBy(somethingWins, {}, { toString: "own" }),
    { toString: "own" },
    "given [a key that exists on Object.prototype] should [pass left as undefined]"
  )

  {
    const a = JSON.parse(
      '{ "port": 3000, "__proto__": { "isAdmin": true } }'
    ) as Record<string, unknown>
    const merged = mergeBy(somethingWins, a, { port: 8080 })

    t.deepEqual(
      [
        Object.keys(merged),
        Object.getPrototypeOf(merged) === Object.prototype,
        "isAdmin" in merged,
      ],
      [["port", "__proto__"], true, false],
      "given [a __proto__ key in a] should [keep it an own key, and keep the prototype]"
    )
  }

  {
    const merged = mergeBy(
      somethingWins,
      { port: 3000 },
      JSON.parse('{ "constructor": "admin" }') as Record<string, unknown>
    )

    t.deepEqual(
      [
        Object.hasOwn(merged, "constructor"),
        Object.getPrototypeOf(merged) === Object.prototype,
      ],
      [true, true],
      "given [a constructor key in b] should [set an own key]"
    )
  }

  {
    const a: Record<string, unknown> = { port: 3000 }

    Object.defineProperty(a, "internal", {
      value: { token: "secret" },
      enumerable: false,
    })

    t.deepEqual(
      mergeBy(somethingWins, a, { internal: {} }),
      { port: 3000, internal: {} },
      "given [a non-enumerable key of a] should [pass left as undefined, and keep its value out of the result]"
    )
  }

  {
    const polluted = JSON.parse(
      '{ "__proto__": { "polluted": true } }'
    ) as Record<string, unknown>
    const merged = mergeBy(somethingWins, { a: 1 }, polluted)

    t.deepEqual(
      Object.keys(merged),
      ["a", "__proto__"],
      "given [an own __proto__ key in b] should [keep it as an own key]"
    )
    t.equal(
      Object.getPrototypeOf(merged),
      Object.prototype,
      "given [an own __proto__ key in b] should [leave the prototype alone]"
    )
  }

  t.end()
})

test("mergeBy - curried", t => {
  const defaults: { port: number; debug: boolean; host?: string } = {
    port: 3000,
    debug: false,
  }

  t.deepEqual(
    mergeBy(
      somethingWins,
      defaults
    )({
      port: undefined,
      host: "0.0.0.0",
    }),
    { port: 3000, debug: false, host: "0.0.0.0" },
    "given [somethingWins strategy, curried with left] should [merge right when called]"
  )

  t.end()
})

test("mergeBy - invalid input", t => {
  t.throws(
    // @ts-expect-error Expected 2-3 arguments, but got 1
    () => mergeBy(somethingWins),
    /expected 'a' to be 'Object', got 'Undefined'/,
    "given [only a strategy] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'MergeStrategy'
    () => mergeBy(42, { a: 1 }, { b: 2 }),
    /expected 'strategy' to be 'Function', got 'Number'/,
    "given [a number as strategy] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'string' is not assignable to ... type 'PlainObject'
    () => mergeBy((left: unknown) => left, "lorem", { b: 2 }),
    /expected 'a' to be 'Object', got 'String'/,
    "given [a string as a] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'null' is not assignable to ... type 'PlainObject'
    () => mergeBy((left: unknown) => left, { a: 1 }, null),
    /expected 'b' to be 'Object', got 'Null'/,
    "given [null as b] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error Type 'Date' has no properties in common with type 'Partial<{ a: number; }>'
    () => mergeBy(somethingWins, { a: 1 })(new Date()),
    /expected 'b' to be 'Object', got 'Date'/,
    "given [a Date as curried b] should [throw TypeError, a Date is not plain]"
  )

  t.end()
})

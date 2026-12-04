import { expect, test, describe } from "tstyche"

import { mergeBy } from "./merge-by.js"
import type { PlainObject } from "../../../types/object.js"
import { defaultTo } from "../../default-to/default-to.js"
import { isSomething } from "../../is/is.js"
import { definedWins } from "../defined-wins/defined-wins.js"

// Typed `(left: unknown, right: unknown) => unknown`, not as a PickStrategy
const untypedWins = (left: unknown, right: unknown) =>
  isSomething(right) ? right : left

describe("mergeBy", () => {
  test("mergeBy - uncurried", () => {
    type Settings = { port: number; debug: boolean }
    const defaults: Settings = { port: 3000, debug: false }

    expect(mergeBy(untypedWins, { a: 1 }, { a: 2 })).type.toBe<PlainObject>()

    // given [a PickStrategy] should [return the type of a]
    expect(mergeBy(definedWins, defaults, { port: 8080 })).type.toBe<Settings>()

    // given [a curried function as the strategy] should [return PlainObject]
    expect(mergeBy(defaultTo, defaults, { port: 1 })).type.toBe<PlainObject>()
  })

  test("mergeBy - curried", () => {
    type Settings = { port: number; debug: boolean }
    const defaults: Settings = { port: 3000, debug: false }
    const mergeWithDefaults = mergeBy(untypedWins, { port: 3000 })

    expect(mergeWithDefaults).type.toBe<(b: PlainObject) => PlainObject>()
    expect(mergeWithDefaults({ port: undefined })).type.toBe<PlainObject>()
    expect(
      mergeBy(definedWins, defaults)({ debug: true })
    ).type.toBe<Settings>()
  })

  test("mergeBy - invalid input", () => {
    type Settings = { port: number; debug: boolean }
    const defaults: Settings = { port: 3000, debug: false }

    // @ts-expect-error Expected 2-3 arguments, but got 1.
    mergeBy(untypedWins)

    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'MergeStrategy'.
    mergeBy(42, { a: 1 }, { a: 2 })

    // given [a PickStrategy] should [reject a value of another type]
    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    mergeBy(definedWins, defaults, { port: "8080" })
  })
})

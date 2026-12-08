import { describe, expect, test } from "tstyche"

import type { MaybePromise } from "./function.js"

describe("MaybePromise", () => {
  test("MaybePromise - valid input", () => {
    // given [a value or a promise of it] should [accept both]
    {
      expect<MaybePromise<string>>().type.toBeAssignableFrom<string>()
      expect<MaybePromise<string>>().type.toBeAssignableFrom<Promise<string>>()
    }

    // given [an awaited MaybePromise] should [resolve to the value]
    {
      expect<Awaited<MaybePromise<string>>>().type.toBe<string>()
    }
  })

  test("MaybePromise - invalid input", () => {
    // given [a promise of another type] should [reject it]
    {
      expect<MaybePromise<string>>().type.not.toBeAssignableFrom<
        Promise<number>
      >()
    }
  })
})

import { describe, expect, test } from "tstyche"

import type { Simplify } from "./simplify.js"

describe("Simplify", () => {
  test("Simplify - valid input", () => {
    // given [an intersection] should [resolve to one object type]
    {
      expect<Simplify<{ a: number } & { b: string }>>().type.toBe<{
        a: number
        b: string
      }>()
    }

    // given [an optional or a readonly key] should [keep its modifier]
    {
      expect<Simplify<{ a?: number } & { readonly b: string }>>().type.toBe<{
        a?: number
        readonly b: string
      }>()
    }
  })
})

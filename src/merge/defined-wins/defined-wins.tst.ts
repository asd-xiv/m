import { expect, test, describe } from "tstyche"

import { definedWins } from "./defined-wins.js"
import type { PickStrategy } from "../types/strategy.js"

describe("definedWins", () => {
  test("definedWins - uncurried", () => {
    // given [two values of one type] should [return that type]
    {
      const port: number = 3000

      expect(definedWins(port, 8080)).type.toBe<number>()
      expect(definedWins(port, undefined)).type.toBe<number>()
    }

    // given [definedWins] should [match PickStrategy]
    {
      expect(definedWins).type.toBe<PickStrategy>()
    }
  })

  test("definedWins - invalid input", () => {
    // given [a right of another type] should [reject it]
    {
      const port: number = 3000

      // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'number'.
      definedWins(port, "8080")
    }
  })
})

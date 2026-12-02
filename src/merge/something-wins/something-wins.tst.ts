import { expect, test, describe } from "tstyche"

import { somethingWins } from "./something-wins.js"
import type { PickStrategy } from "../types/strategy.js"

describe("somethingWins", () => {
  test("somethingWins - uncurried", () => {
    // given [two values of one type] should [return that type]
    {
      const port: number = 3000

      expect(somethingWins(port, 8080)).type.toBe<number>()
      expect(somethingWins(port, undefined)).type.toBe<number>()
    }

    // given [somethingWins] should [match PickStrategy]
    {
      expect(somethingWins).type.toBe<PickStrategy>()
    }
  })
})

import { expect, test, describe } from "tstyche"

import { rightWins } from "./right-wins.js"
import type { ReplaceStrategy } from "../types/strategy.js"

describe("rightWins", () => {
  test("rightWins - uncurried", () => {
    // given [two values of one type] should [return that type or undefined]
    {
      const layer: string = "grid"

      expect(rightWins(layer, "guides")).type.toBe<string | undefined>()
    }

    // given [rightWins] should [match ReplaceStrategy]
    {
      expect(rightWins).type.toBe<ReplaceStrategy>()
    }
  })
})

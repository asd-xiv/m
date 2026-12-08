import { describe, expect, test } from "tstyche"

import { _buildRounding } from "./build-rounding.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"

const round = _buildRounding({ name: "round", mode: Math.round })

describe("_buildRounding", () => {
  test("_buildRounding - uncurried", () => {
    // given [a number alone] should [return a number]
    {
      expect(round(1.5)).type.toBe<number>()
    }

    // given [options and a number] should [return a number]
    {
      expect(round({ decimals: 2 }, 1.005)).type.toBe<number>()
      expect(round({}, 1.5)).type.toBe<number>()
    }
  })

  test("_buildRounding - curried", () => {
    // given [options alone] should [return a step that takes a number]
    {
      expect(round({ decimals: 2 })).type.toBe<(input: number) => number>()
    }

    // given [the function as a map step] should [return a number array]
    {
      expect(map(round, [1.4, 1.6])).type.toBe<number[]>()
    }

    // given [a step in a declared pipe] should [type the pipe]
    {
      type FindDurationMs = (input: { durationMs: number }) => number

      const findDurationMs: FindDurationMs = pipe(
        read("durationMs"),
        round({ decimals: 2 })
      )

      expect(findDurationMs).type.toBe<FindDurationMs>()
    }
  })

  test("_buildRounding - invalid input", () => {
    // given [no argument] should [reject the call]
    {
      // @ts-expect-error Expected 1-2 arguments, but got 0
      round()
    }

    // given [a string alone] should [reject it]
    {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      round("1.5")
    }

    // given [a string as decimals] should [reject it]
    {
      // @ts-expect-error Type 'string' is not assignable to type 'number'
      round({ decimals: "2" }, 1.5)
    }
  })
})

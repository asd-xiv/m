import { describe, expect, test } from "tstyche"

import { formatDuration } from "./format-duration.js"
import type { Rounding } from "./format-duration.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"
import type { RoundFn } from "../_utils/build-rounding.js"
import { trunc } from "../trunc/trunc.js"

describe("formatDuration", () => {
  test("formatDuration - uncurried", () => {
    // given [an input] should [return a string]
    {
      expect(formatDuration(1264.09)).type.toBe<string>()
    }

    // given [options and an input] should [return a string]
    {
      expect(formatDuration({ decimals: 1 }, 1264.09)).type.toBe<string>()
      expect(formatDuration({}, 1264.09)).type.toBe<string>()
    }

    // given [round, trunc, ceil or floor] should [take it with no wrapper]
    {
      expect<Rounding>().type.toBeAssignableFrom<RoundFn>()
      expect(formatDuration({ rounding: trunc }, 1299)).type.toBe<string>()
    }
  })

  test("formatDuration - curried", () => {
    // given [options only] should [return a step that takes a number]
    {
      expect(formatDuration({ decimals: 0 })).type.toBe<
        (input: number) => string
      >()
    }

    // given [formatDuration as a map step] should [return a string array]
    {
      expect(map(formatDuration, [5, 1500])).type.toBe<string[]>()
    }

    // given [a step in a declared pipe] should [type the pipe]
    {
      type FindDurationText = (input: { durationMs: number }) => string

      const findDurationText: FindDurationText = pipe(
        read("durationMs"),
        formatDuration({ decimals: 0 })
      )

      expect(findDurationText).type.toBe<FindDurationText>()
    }
  })

  test("formatDuration - invalid input", () => {
    // given [no argument] should [reject the call]
    {
      // @ts-expect-error Expected 1-2 arguments, but got 0.
      formatDuration()
    }

    // given [a string as input] should [reject it]
    {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
      formatDuration("1s")
    }

    // given [a rounding that takes one number] should [reject it]
    {
      // @ts-expect-error Type '(input: number) => number' is not assignable to type 'Rounding'.
      formatDuration({ rounding: (input: number) => Math.round(input) }, 1500)
    }
  })
})

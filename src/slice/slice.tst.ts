import { describe, expect, test } from "tstyche"

import { slice } from "./slice.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { split } from "../split/split.js"

describe("slice", () => {
  test("slice - uncurried", () => {
    // returns a string for a string
    expect(slice(1, 3, "abcd")).type.toBe<string>()
    expect(slice(-2, Infinity, "abcd")).type.toBe<string>()

    {
      const input = [1, 2, 3, 4]

      expect(slice(1, 3, input)).type.toBe<number[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(slice(0, 1, input)).type.toBe<{ id: number }[]>()
    }

    {
      // returns an array of the items of a tuple
      const input: [number, string] = [1, "a"]

      expect(slice(0, 1, input)).type.toBe<(number | string)[]>()
    }
  })

  test("slice - readonly input", () => {
    const input: readonly number[] = [1, 2, 3]

    expect(slice(0, 2, input)).type.toBe<number[]>()
    expect(slice(0, 2)(input)).type.toBe<number[]>()
  })

  test("slice - curried", () => {
    {
      const cutMiddle = slice(1, 3)

      expect(cutMiddle("abcd")).type.toBe<string>()
      expect(cutMiddle([1, 2, 3, 4])).type.toBe<number[]>()
    }

    {
      // a step returns the kind the step above it passes down
      const dates = ["2026-12-03", "2025-01-15"]
      const rows = [["a", "b", "c"]]

      expect(map(slice(0, 4), dates)).type.toBe<string[]>()
      expect(map([slice(1, 3), join("-")], rows)).type.toBe<string[]>()
      expect(pipe(split(","), slice(0, 2))("a,b,c")).type.toBe<string[]>()
      expect(pipe(join(""), slice(0, 2))(["a", "b", "c"])).type.toBe<string>()
    }
  })

  test("slice - invalid input", () => {
    // @ts-expect-error Expected 2-3 arguments, but got 1.
    slice(1)

    // @ts-expect-error Expected 2-3 arguments, but got 0.
    slice()

    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    slice("1", 3, "abcd")

    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    slice(1, "3", "abcd")

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    slice(1, 3, 42)

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    slice(1, 3)(42)

    // @ts-expect-error ... type 'undefined' is not assignable to ... type 'Sequence'
    slice(1, 3, undefined)
  })
})

import { expect, test, describe } from "tstyche"

import { takeLast } from "./take-last.js"
import { join } from "../../join/join.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"

describe("takeLast", () => {
  test("takeLast - uncurried", () => {
    {
      const input = [1, 2, 3]

      expect(takeLast(input)).type.toBe<number[]>()
      expect(takeLast(2, input)).type.toBe<number[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(takeLast(input)).type.toBe<{ id: number }[]>()
      expect(takeLast(1, input)).type.toBe<{ id: number }[]>()
    }

    // returns a string for a string
    expect(takeLast("abc")).type.toBe<string>()
    expect(takeLast(2, "abc")).type.toBe<string>()

    {
      // returns an array of the items of a tuple
      const input: [number, string] = [1, "a"]

      expect(takeLast(1, input)).type.toBe<(number | string)[]>()
    }
  })

  test("takeLast - readonly input", () => {
    const input: readonly number[] = [1, 2, 3]

    expect(takeLast(input)).type.toBe<number[]>()
    expect(takeLast(1, input)).type.toBe<number[]>()
    expect(takeLast(1)(input)).type.toBe<number[]>()
  })

  test("takeLast - curried", () => {
    {
      const input = ["a", "b", "c"]
      const applyTwo = takeLast(2)

      expect(applyTwo(input)).type.toBe<string[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(takeLast(1)(input)).type.toBe<{ id: number }[]>()
    }

    expect(takeLast(2)("abc")).type.toBe<string>()

    {
      // a step returns the kind the step above it passes down
      const words = ["@throws", "{Error}"]
      const rows = [["a", "b"], ["c"]]

      expect(pipe(join(" "), takeLast(7))(words)).type.toBe<string>()
      expect(map([takeLast(1), join("")], rows)).type.toBe<string[]>()
    }

    {
      // TypeScript reads a bare `takeLast` from its last signature, where `S`
      // is any sequence, so the kind is lost. Write `takeLast(1)` to keep it
      const rows = [[1, 2], [3]]

      expect(map(takeLast, rows)).type.toBe<(string | unknown[])[]>()
      expect(map(takeLast(1), rows)).type.toBe<number[][]>()
    }
  })

  test("takeLast - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    takeLast(1, 42)

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    takeLast(1)(42)

    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    takeLast("2", [1, 2, 3])
  })
})

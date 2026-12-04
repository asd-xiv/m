import { expect, test, describe } from "tstyche"

import { dropLast } from "./drop-last.js"
import { join } from "../../join/join.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"

describe("dropLast", () => {
  test("dropLast - uncurried", () => {
    {
      const input = [1, 2, 3]

      expect(dropLast(input)).type.toBe<number[]>()
      expect(dropLast(2, input)).type.toBe<number[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(dropLast(input)).type.toBe<{ id: number }[]>()
      expect(dropLast(1, input)).type.toBe<{ id: number }[]>()
    }

    // returns a string for a string
    expect(dropLast("abc")).type.toBe<string>()
    expect(dropLast(2, "abc")).type.toBe<string>()

    {
      // returns an array of the items of a tuple
      const input: [number, string] = [1, "a"]

      expect(dropLast(1, input)).type.toBe<(number | string)[]>()
    }
  })

  test("dropLast - readonly input", () => {
    const input: readonly number[] = [1, 2, 3]

    expect(dropLast(input)).type.toBe<number[]>()
    expect(dropLast(1, input)).type.toBe<number[]>()
    expect(dropLast(1)(input)).type.toBe<number[]>()
  })

  test("dropLast - curried", () => {
    {
      const input = ["a", "b", "c"]
      const dropTwo = dropLast(2)

      expect(dropTwo(input)).type.toBe<string[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(dropLast(1)(input)).type.toBe<{ id: number }[]>()
    }

    expect(dropLast(2)("abc")).type.toBe<string>()

    {
      // a step returns the kind the step above it passes down
      const words = ["@throws", "{Error}"]
      const rows = [["a", "b"], ["c"]]

      expect(pipe(join(" "), dropLast(8))(words)).type.toBe<string>()
      expect(map([dropLast(1), join("")], rows)).type.toBe<string[]>()
    }

    {
      // TypeScript reads a bare `dropLast` from its last signature, where `S`
      // is any sequence, so the kind is lost. Write `dropLast(1)` to keep it
      const rows = [[1, 2], [3]]

      expect(map(dropLast, rows)).type.toBe<(string | unknown[])[]>()
      expect(map(dropLast(1), rows)).type.toBe<number[][]>()
    }
  })

  test("dropLast - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    dropLast(1, 42)

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    dropLast(1)(42)

    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    dropLast("2", [1, 2, 3])
  })
})

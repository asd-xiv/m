import { expect, test, describe } from "tstyche"

import { take } from "./take.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"

describe("take", () => {
  test("take - uncurried", () => {
    {
      const input = [1, 2, 3]

      expect(take(input)).type.toBe<number[]>()
      expect(take(2, input)).type.toBe<number[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(take(input)).type.toBe<{ id: number }[]>()
      expect(take(1, input)).type.toBe<{ id: number }[]>()
    }

    // returns a string for a string
    expect(take("abc")).type.toBe<string>()
    expect(take(2, "abc")).type.toBe<string>()

    {
      // returns an array of the items of a tuple
      const input: [number, string] = [1, "a"]

      expect(take(1, input)).type.toBe<(number | string)[]>()
    }
  })

  test("take - readonly input", () => {
    const input: readonly number[] = [1, 2, 3]

    expect(take(input)).type.toBe<number[]>()
    expect(take(1, input)).type.toBe<number[]>()
    expect(take(1)(input)).type.toBe<number[]>()
  })

  test("take - curried", () => {
    {
      const input = ["a", "b", "c"]
      const applyTwo = take(2)

      expect(applyTwo(input)).type.toBe<string[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(take(1)(input)).type.toBe<{ id: number }[]>()
    }

    expect(take(2)("abc")).type.toBe<string>()

    {
      // a step returns the kind the step above it passes down
      const words = ["@throws", "{Error}"]
      const rows = [["a", "b"], ["c"]]

      expect(pipe(join(" "), take(7))(words)).type.toBe<string>()
      expect(map([take(1), join("")], rows)).type.toBe<string[]>()
    }

    {
      // TypeScript reads a bare `take` from its last signature, where `S` is
      // any sequence, so the kind is lost. Write `take(1)` to keep it
      const rows = [[1, 2], [3]]

      expect(map(take, rows)).type.toBe<(string | unknown[])[]>()
      expect(map(take(1), rows)).type.toBe<number[][]>()
    }
  })

  test("take - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    take(1, 42)

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    take(1)(42)

    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    take("2", [1, 2, 3])
  })
})

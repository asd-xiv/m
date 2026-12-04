import { expect, test, describe } from "tstyche"

import { drop } from "./drop.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { trimEnd } from "../trim/end/trim-end.js"
import { trim } from "../trim/trim.js"

describe("drop", () => {
  test("drop - uncurried", () => {
    {
      const input = [1, 2, 3]

      expect(drop(input)).type.toBe<number[]>()
      expect(drop(2, input)).type.toBe<number[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(drop(input)).type.toBe<{ id: number }[]>()
      expect(drop(1, input)).type.toBe<{ id: number }[]>()
    }

    // returns a string for a string
    expect(drop("abc")).type.toBe<string>()
    expect(drop(2, "abc")).type.toBe<string>()

    {
      // returns an array of the items of a tuple
      const input: [number, string] = [1, "a"]

      expect(drop(1, input)).type.toBe<(number | string)[]>()
    }
  })

  test("drop - readonly input", () => {
    const input: readonly number[] = [1, 2, 3]

    expect(drop(input)).type.toBe<number[]>()
    expect(drop(1, input)).type.toBe<number[]>()
    expect(drop(1)(input)).type.toBe<number[]>()
  })

  test("drop - curried", () => {
    {
      const input = ["a", "b", "c"]
      const applyTwo = drop(2)

      expect(applyTwo(input)).type.toBe<string[]>()
    }

    {
      const input = [{ id: 1 }, { id: 2 }]

      expect(drop(1)(input)).type.toBe<{ id: number }[]>()
    }

    expect(drop(2)("abc")).type.toBe<string>()

    {
      // a step returns the kind the step above it passes down: an array of
      // lines in the pipe array, a string after `join`
      const groups: [string, ...string[]][] = [["@example", "useThing()"]]
      const words = ["@throws", "{Error}"]

      expect(map([drop(1), join("\n"), trimEnd], groups)).type.toBe<string[]>()
      expect(pipe(join(" "), drop(8), trim)(words)).type.toBe<string>()
    }

    {
      // TypeScript reads a bare `drop` from its last signature, where `S` is
      // any sequence, so the kind is lost. Write `drop(1)` to keep it
      const rows = [[1, 2], [3]]

      expect(map(drop, rows)).type.toBe<(string | unknown[])[]>()
      expect(map(drop(1), rows)).type.toBe<number[][]>()
    }
  })

  test("drop - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    drop(1, 42)

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    drop(1)(42)

    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    drop("2", [1, 2, 3])
  })
})

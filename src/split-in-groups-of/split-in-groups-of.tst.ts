import { expect, test, describe } from "tstyche"

import { splitInGroupsOf } from "./split-in-groups-of.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { trim } from "../trim/trim.js"

describe("splitInGroupsOf", () => {
  test("splitInGroupsOf - uncurried", () => {
    expect(splitInGroupsOf(2, [1, 2, 3, 4])).type.toBe<number[][]>()
    expect(splitInGroupsOf(2, ["a", "b"])).type.toBe<string[][]>()
    const readonlyInput: readonly number[] = [1, 2, 3]

    expect(splitInGroupsOf(2, readonlyInput)).type.toBe<number[][]>()
    expect(splitInGroupsOf(3, [{ id: 1 }])).type.toBe<{ id: number }[][]>()

    // returns an array of strings for a string
    expect(splitInGroupsOf(2, "abcde")).type.toBe<string[]>()
  })

  test("splitInGroupsOf - curried", () => {
    const byTwo = splitInGroupsOf(2)

    expect(byTwo([1, 2, 3, 4])).type.toBe<number[][]>()
    expect(byTwo(["a", "b"])).type.toBe<string[][]>()
    expect(splitInGroupsOf(2)([{ id: 1 }])).type.toBe<{ id: number }[][]>()
    expect(byTwo("abcde")).type.toBe<string[]>()

    {
      // a step returns groups of the kind the step above it passes down
      const cardNumber = " 4242424242424242 "
      const rows = [["a", "b", "c"], ["d"]]

      expect(
        pipe(trim, splitInGroupsOf(4), join(" "))(cardNumber)
      ).type.toBe<string>()
      expect(map([splitInGroupsOf(2), map(join(""))], rows)).type.toBe<
        string[][]
      >()
    }
  })

  test("splitInGroupsOf - invalid input", () => {
    // @ts-expect-error Argument of type ... is not assignable to parameter of type 'number'.
    splitInGroupsOf("2", [1, 2])

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    splitInGroupsOf(2, 42)

    // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
    splitInGroupsOf(2)(42)
  })
})

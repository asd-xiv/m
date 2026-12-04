import { describe, expect, test } from "tstyche"

import { splitInGroupsWhen } from "./split-in-groups-when.js"
import { filter } from "../filter/filter.js"
import { isEqual } from "../is-equal/is-equal.js"
import { pipe } from "../pipe/pipe.js"
import { read } from "../read/read.js"

const isOdd = (input: number): boolean => input % 2 !== 0

describe("splitInGroupsWhen", () => {
  test("splitInGroupsWhen - uncurried", () => {
    expect(splitInGroupsWhen(isOdd, [1, 2, 3, 4])).type.toBe<
      [number, ...number[]][]
    >()

    expect(splitInGroupsWhen(isOdd, [])).type.toBe<[number, ...number[]][]>()

    expect(
      splitInGroupsWhen(
        [read("kind"), isEqual("h1")],
        [{ kind: "h1" }, { kind: "p" }]
      )
    ).type.toBe<[{ kind: string }, ...{ kind: string }[]][]>()

    {
      // a readonly array is accepted
      const input: readonly number[] = [1, 2, 3]

      expect(splitInGroupsWhen(isOdd, input)).type.toBe<
        [number, ...number[]][]
      >()
    }

    {
      // every group holds at least one item, so a step that reads the first
      // item of a group gets a string, never undefined
      const lines = ["A hook.", "@example", "useThing()"]
      const groups = splitInGroupsWhen(line => line.startsWith("@"), lines)
      const keepTagGroups = filter([
        (group: [string, ...string[]]) => group[0],
        (s: string) => s.startsWith("@"),
      ])

      expect(keepTagGroups(groups)).type.toBe<[string, ...string[]][]>()
    }
  })

  test("splitInGroupsWhen - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const isPositive = (value: number) => value > 0
    const items: { id: number }[] = [{ id: 1 }]

    expect(
      splitInGroupsWhen(
        [pick, inc, inc, inc, inc, inc, inc, inc, inc, isPositive],
        items
      )
    ).type.toBe<[{ id: number }, ...{ id: number }[]][]>()
  })

  test("splitInGroupsWhen - curried", () => {
    expect(splitInGroupsWhen(isOdd)([1, 2, 3, 4])).type.toBe<
      [number, ...number[]][]
    >()

    {
      // you only need to type the 1st function in the pipe chain, the rest
      // will get inferred
      const pickKind = (block: { kind: string }) => block.kind
      const blocks = [{ kind: "h1" }, { kind: "p" }]
      const sections = splitInGroupsWhen([pickKind, kind => kind === "h1"])(
        blocks
      )

      expect(sections).type.toBe<[{ kind: string }, ...{ kind: string }[]][]>()
    }

    {
      // in a pipe, type the predicate: it is the only place TypeScript can
      // read the item type from
      const findTagGroups = pipe(
        splitInGroupsWhen((line: string) => line.startsWith("@")),
        filter([
          (group: [string, ...string[]]) => group[0],
          (s: string) => s.startsWith("@"),
        ])
      )

      expect(findTagGroups(["A hook.", "@example", "useThing()"])).type.toBe<
        [string, ...string[]][]
      >()
    }
  })

  test("splitInGroupsWhen - invalid input", () => {
    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    splitInGroupsWhen(isOdd, [1, "2", 3])

    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    splitInGroupsWhen(isOdd)([1, "2", 3])

    // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly number[]'
    splitInGroupsWhen(isOdd, "1234")

    // @ts-expect-error Type 'number' is not assignable to type 'boolean'.
    splitInGroupsWhen((input: number) => input, [1, 2, 3])
  })
})

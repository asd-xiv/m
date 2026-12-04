import { describe, expect, test } from "tstyche"

import { partition } from "./partition.js"
import { isSomething } from "../is/is.js"
import { isMatch } from "../is-match/is-match.js"

const isEven = (input: number): boolean => input % 2 === 0

describe("partition", () => {
  test("partition - uncurried", () => {
    expect(partition(isEven, [1, 2, 3])).type.toBe<[number[], number[]]>()

    expect(partition(isEven, [])).type.toBe<[number[], number[]]>()

    expect(
      partition([item => item.id, id => id > 0], [{ id: 1 }, { id: 2 }])
    ).type.toBe<[{ id: number }[], { id: number }[]]>()

    {
      // a readonly array is accepted
      const input: readonly number[] = [1, 2, 3]

      expect(partition(isEven, input)).type.toBe<[number[], number[]]>()
    }
  })

  test("partition - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const isPositive = (value: number) => value > 0
    const items: { id: number }[] = [{ id: 1 }]

    expect(
      partition(
        [pick, inc, inc, inc, inc, inc, inc, inc, inc, isPositive],
        items
      )
    ).type.toBe<[{ id: number }[], { id: number }[]]>()
  })

  test("partition - curried", () => {
    expect(partition(isEven)([1, 2, 3])).type.toBe<[number[], number[]]>()

    {
      // you only need to type the 1st function in the pipe chain, the rest
      // will get inferred
      const pickId = (item: { id: number }) => item.id
      const items = [{ id: 1 }, { id: 2 }]
      const partitionedItems = partition([pickId, id => id > 0])(items)

      expect(partitionedItems).type.toBe<[{ id: number }[], { id: number }[]]>()
    }
  })

  test("partition - type guard", () => {
    const isNumber = (input: number | string): input is number =>
      typeof input === "number"
    const mixed: (number | string)[] = [1, "a"]

    // A type guard narrows the items, as Array.prototype.filter does
    expect(partition(isSomething, [1, null, undefined])).type.toBe<
      [number[], (null | undefined)[]]
    >()
    expect(partition(isNumber)(mixed)).type.toBe<[number[], string[]]>()
  })

  test("partition - with isMatch", () => {
    type DoneTask = { id: number; status: "done" }
    type OpenTask = { id: number; status: "open" }
    const tasks: (DoneTask | OpenTask)[] = [{ id: 1, status: "done" }]

    // The type guard overloads come first, so isMatch takes its item type
    // from the input
    expect(partition(isMatch({ status: "done" }), tasks)).type.toBe<
      [DoneTask[], OpenTask[]]
    >()
  })

  test("partition - invalid input", () => {
    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    partition(isEven, [1, "2", 3])

    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    partition(isEven)([1, "2", 3])
  })
})

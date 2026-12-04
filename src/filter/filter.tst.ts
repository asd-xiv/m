import { expect, test, describe } from "tstyche"

import { filter } from "./filter.js"
import { isSomething } from "../is/is.js"
import { isMatch } from "../is-match/is-match.js"

const isEven = (input: number): boolean => input % 2 === 0

describe("filter", () => {
  test("filter - uncurried", () => {
    {
      const input = [1, 2, 3]

      expect(
        filter(item => {
          expect(item).type.toBe<number>()

          return isEven(item)
        }, input)
      ).type.toBe<number[]>()
    }

    {
      const input = [{ id: "string" }, { id: 2 }, { id: 3 }]

      expect(
        filter(
          [
            item => {
              expect(item).type.toBe<{ id: string } | { id: number }>()

              return item.id
            },
            field => {
              expect(field).type.toBe<string | number>()

              return typeof field === "number"
            },
          ],
          input
        )
      ).type.toBe<({ id: string } | { id: number })[]>()
    }

    expect(filter(isEven, [])).type.toBe<number[]>()

    {
      // a readonly array is accepted
      const input: readonly number[] = [1, 2, 3]

      expect(filter(isEven, input)).type.toBe<number[]>()
    }
  })

  test("filter - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const isPositive = (value: number) => value > 0
    const items: { id: number }[] = [{ id: 1 }]

    expect(
      filter([pick, inc, inc, inc, inc, inc, inc, inc, inc, isPositive], items)
    ).type.toBe<{ id: number }[]>()
  })

  test("filter - curried", () => {
    {
      const input = [1, 2, 3]

      expect(
        filter(item => {
          expect(item).type.toBe<unknown>()

          return isEven(item as number)
        })(input)
      ).type.toBe<unknown[]>()
    }

    {
      const input = [1, 2, 3]

      expect(filter(isEven)(input)).type.toBe<number[]>()
    }
  })

  test("filter - type guard", () => {
    const isNumber = (input: number | string): input is number =>
      typeof input === "number"
    const mixed: (number | string)[] = [1, "a"]

    // A type guard narrows the items, as Array.prototype.filter does
    expect(filter(isSomething, [1, null, undefined])).type.toBe<number[]>()
    expect(filter(isNumber)(mixed)).type.toBe<number[]>()
  })

  test("filter - with isMatch", () => {
    type DoneTask = { id: number; status: "done" }
    type OpenTask = { id: number; status: "open" }
    const tasks: (DoneTask | OpenTask)[] = [{ id: 1, status: "done" }]

    // The type guard overloads come first, so isMatch takes its item type
    // from the input
    expect(filter(isMatch({ status: "done" }), tasks)).type.toBe<DoneTask[]>()
  })

  test("filter - invalid input", () => {
    const input = [1, "2", 3]

    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    filter(isEven, input)

    const filterEven = filter(isEven)

    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    filterEven(input)
  })
})

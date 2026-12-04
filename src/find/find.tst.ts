import { expect, test, describe } from "tstyche"

import { find } from "./find.js"
import { isSomething } from "../is/is.js"
import { isMatch } from "../is-match/is-match.js"

const isEven = (input: number): boolean => input % 2 === 0

describe("find", () => {
  test("find - uncurried", () => {
    {
      const input = [1, 2, 3]

      expect(
        find(item => {
          expect(item).type.toBe<number>()

          return isEven(item)
        }, input)
      ).type.toBe<number | undefined>()
    }

    {
      const input = [{ id: "string" }, { id: 2 }, { id: 3 }]

      expect(
        find(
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
      ).type.toBe<{ id: string } | { id: number } | undefined>()
    }

    {
      // a readonly array is accepted
      const input: readonly number[] = [1, 2, 3]

      expect(find(isEven, input)).type.toBe<number | undefined>()
    }
  })

  test("find - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const isPositive = (value: number) => value > 0
    const items: { id: number }[] = [{ id: 1 }]

    expect(
      find([pick, inc, inc, inc, inc, inc, inc, inc, inc, isPositive], items)
    ).type.toBe<{ id: number } | undefined>()
  })

  test("find - curried", () => {
    {
      const input = [1, 2, 3]

      expect(
        find(item => {
          expect(item).type.toBe<unknown>()

          return isEven(item as number)
        })(input)
      ).type.toBe<unknown>()
    }

    {
      const input = [1, 2, 3]

      expect(find(isEven)(input)).type.toBe<number | undefined>()
    }
  })

  test("find - type guard", () => {
    const isNumber = (input: number | string): input is number =>
      typeof input === "number"
    const mixed: (number | string)[] = [1, "a"]

    // A type guard narrows the items, as Array.prototype.filter does
    expect(find(isSomething, [1, null, undefined])).type.toBe<
      number | undefined
    >()
    expect(find(isNumber)(mixed)).type.toBe<number | undefined>()
  })

  test("find - with isMatch", () => {
    type DoneTask = { id: number; status: "done" }
    type OpenTask = { id: number; status: "open" }
    const tasks: (DoneTask | OpenTask)[] = [{ id: 1, status: "done" }]

    // The type guard overloads come first, so isMatch takes its item type
    // from the input
    expect(find(isMatch({ status: "done" }), tasks)).type.toBe<
      DoneTask | undefined
    >()
  })

  test("find - invalid input", () => {
    {
      const input = [1, "2", 3]

      // @ts-expect-error Type 'string' is not assignable to type 'number'.
      find(isEven, input)
    }

    {
      const input = [1, "2", 3]
      const findEven = find(isEven)

      // @ts-expect-error Type 'string' is not assignable to type 'number'.
      findEven(input)
    }
  })
})

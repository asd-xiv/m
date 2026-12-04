import { expect, test, describe } from "tstyche"

import { all } from "./all.js"

const isEven = (input: number): boolean => input % 2 === 0

describe("all", () => {
  test("all - uncurried", () => {
    const input = [1, 2, 3]

    expect(
      all(item => {
        expect(item).type.toBe<number>()

        return isEven(item)
      }, input)
    ).type.toBe<boolean>()

    expect(all(isEven, input)).type.toBe<boolean>()

    {
      const input = [{ id: "string" }, { id: 2 }, { id: 3 }]

      expect(
        all(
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
      ).type.toBe<boolean>()
    }

    {
      // a readonly array is accepted
      const input: readonly number[] = [1, 2, 3]

      expect(all(isEven, input)).type.toBe<boolean>()
    }
  })

  test("all - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const isPositive = (value: number) => value > 0
    const items: { id: number }[] = [{ id: 1 }]

    expect(
      all([pick, inc, inc, inc, inc, inc, inc, inc, inc, isPositive], items)
    ).type.toBe<boolean>()
  })

  test("all - curried", () => {
    const input = [1, 2, 3]

    expect(all(isEven)(input)).type.toBe<boolean>()

    expect(
      all(item => {
        expect(item).type.toBe<unknown>()

        return isEven(item as number)
      })(input)
    ).type.toBe<boolean>()
  })

  test("all - invalid input", () => {
    const input = [1, "2", 3]

    // @ts-expect-error Argument of type ... is not assignable to parameter of type 'readonly number[]'.
    all(isEven, input)

    const allIsEven = all(isEven)

    // @ts-expect-error Argument of type ... is not assignable to parameter of type 'readonly number[]'.
    allIsEven(input)

    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'readonly number[]'.
    all(isEven, 42)
  })
})

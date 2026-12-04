/* eslint-disable @typescript-eslint/no-confusing-void-expression, @typescript-eslint/no-invalid-void-type */
import { expect, test, describe } from "tstyche"

import { forEach } from "./for-each.js"

describe("forEach", () => {
  test("forEach - uncurried", () => {
    {
      const input = [1, 2, 3]
      const output = forEach(item => {
        expect(item).type.toBe<number>()
      }, input)

      expect(output).type.toBe<void>()
    }

    {
      const input = [1, 2, 3]

      forEach(item => {
        expect(item).type.toBe<number>()
      }, input)
    }

    {
      const input: readonly number[] = [1, 2, 3]

      forEach(item => {
        expect(item).type.toBe<number>()
      }, input)
    }

    {
      const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

      forEach(
        [
          item => {
            expect(item).type.toBe<{ id: number }>()
            return item.id
          },
          id => {
            expect(id).type.toBe<number>()
          },
        ],
        input
      )
    }
  })

  test("forEach - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const toText = (value: number) => String(value)
    const items: { id: number }[] = [{ id: 1 }]

    expect(
      forEach([pick, inc, inc, inc, inc, inc, inc, inc, inc, toText], items)
    ).type.toBe<void>()
  })

  test("forEach - curried", () => {
    {
      const input = [1, 2, 3]
      const output = forEach(item => {
        expect(item).type.toBe<unknown>()
      })(input)

      expect(output).type.toBe<void>()
    }

    {
      const logNumber = (item: number) => console.log(item)
      const input = [1, 2, 3]

      forEach(logNumber)(input)
    }
  })

  test("forEach - invalid input", () => {
    {
      const input = [1, "2", 3]
      const logNumber = (item: number) => {
        console.log(item)
      }

      // @ts-expect-error Type 'string' is not assignable to type 'number'.
      forEach(logNumber, input)
    }

    {
      const input = [1, "2", 3]
      const logNumber = (item: number) => {
        console.log(item)
      }
      const forEachLogNumber = forEach(logNumber)

      // @ts-expect-error Type 'string' is not assignable to type 'number'.
      forEachLogNumber(input)
    }
  })
})

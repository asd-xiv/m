import { expect, test, describe } from "tstyche"

import { mapMatrix } from "./map-matrix.js"

const double = (input: number): number => input * 2

describe("mapMatrix", () => {
  test("mapMatrix - uncurried", () => {
    const input = [
      [1, 2],
      [3, 4],
    ]

    expect(
      mapMatrix((item, rowIndex, columnIndex, matrix) => {
        expect(item).type.toBe<number>()
        expect(rowIndex).type.toBe<number>()
        expect(columnIndex).type.toBe<number>()
        expect(matrix).type.toBe<readonly (readonly number[])[]>()

        return item * 2
      }, input)
    ).type.toBe<number[][]>()
  })

  test("mapMatrix - readonly input", () => {
    const input: readonly (readonly number[])[] = [
      [1, 2],
      [3, 4],
    ]

    expect(mapMatrix(double, input)).type.toBe<number[][]>()
  })

  test("mapMatrix - pipe of 10 functions", () => {
    const pick = (item: { id: number }) => item.id
    const inc = (value: number) => value + 1
    const toText = (value: number) => String(value)
    const items: { id: number }[][] = [[{ id: 1 }]]

    expect(
      mapMatrix([pick, inc, inc, inc, inc, inc, inc, inc, inc, toText], items)
    ).type.toBe<string[][]>()
  })

  test("mapMatrix - curried", () => {
    const input = [
      [1, 2],
      [3, 4],
    ]

    expect(
      mapMatrix((item, _rowIndex, _columnIndex, _matrix) => {
        expect(item).type.toBe<unknown>()

        return (item as number) * 2
      })(input)
    ).type.toBe<number[][]>()

    expect(mapMatrix(double)(input)).type.toBe<number[][]>()
  })

  test("mapMatrix - invalid input", () => {
    const input = [
      [1, "2"],
      [3, 4],
    ]

    // @ts-expect-error Type 'string' is not assignable to type 'number'.
    mapMatrix(double, input)
  })
})

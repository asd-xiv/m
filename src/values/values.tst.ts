import { expect, test, describe } from "tstyche"

import { values } from "./values.js"
import { map } from "../map/map.js"

describe("values", () => {
  test("values - uncurried", () => {
    expect(values(["a", "b"])).type.toBe<string[]>()

    const readonlyInput: readonly number[] = [1, 2]

    expect(values(readonlyInput)).type.toBe<number[]>()

    expect(values({ a: 1, b: "x" })).type.toBe<(string | number)[]>()
  })

  test("values - invalid input", () => {
    // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly unknown[] | Record<string, unknown>'.
    values("foo")

    // @ts-expect-error ... type 'number' is not assignable to ... type 'readonly unknown[] | Record<string, unknown>'.
    values(42)
  })

  test("values - as a bare value", () => {
    expect(map(values, [[1, 2], [3]])).type.toBe<number[][]>()

    expect(map(values, [{ a: 1 }, { a: 2 }])).type.toBe<number[][]>()
  })
})

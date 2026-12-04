import { expect, test, describe } from "tstyche"

import { count, length, size } from "./count.js"
import { map } from "../map/map.js"

describe("count", () => {
  test("count - uncurried", () => {
    expect(count([1, 2, 3])).type.toBe<number>()
    expect(count([] as number[])).type.toBe<number>()

    const input = [1, 2, 3] as const

    expect(count(input)).type.toBe<number>()

    expect(count("hello")).type.toBe<number>()
  })

  test("count - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'.
    count(42)

    // @ts-expect-error ... 'a' does not exist in type 'readonly unknown[]'.
    count({ a: 1 })
  })

  test("count - aliases", () => {
    expect(length([1, 2, 3])).type.toBe<number>()
    expect(length("xyz")).type.toBe<number>()
    expect(size([1, 2, 3])).type.toBe<number>()
    expect(size("xyz")).type.toBe<number>()
  })

  test("count - as a bare value", () => {
    expect(map(count, [[1, 2], [3]])).type.toBe<number[]>()

    expect(map(count, ["ab", "c"])).type.toBe<number[]>()
  })
})

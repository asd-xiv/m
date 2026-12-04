import { expect, test, describe } from "tstyche"

import { sort } from "./sort.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { read } from "../read/read.js"

describe("sort", () => {
  test("sort - uncurried", () => {
    const nums = [3, 1, 2]
    const strs = ["c", "a", "b"]

    expect(sort(nums)).type.toBe<number[]>()
    expect(sort("desc", nums)).type.toBe<number[]>()
    expect(sort("asc", strs)).type.toBe<string[]>()

    {
      const readonlyNums: readonly number[] = [3, 1, 2]

      expect(sort(readonlyNums)).type.toBe<number[]>()
    }
  })

  test("sort - curried", () => {
    const nums = [3, 1, 2]
    const strs = ["c", "a", "b"]
    const sortDesc = sort("desc")

    expect(sortDesc(nums)).type.toBe<number[]>()
    expect(sortDesc(strs)).type.toBe<string[]>()
  })

  test("sort - invalid input", () => {
    // @ts-expect-error Argument of type '["up", number[]]' is not assignable to parameter of type 'SortParams'.
    sort("up", [1, 2, 3])
  })

  test("sort - as a bare value", () => {
    type Todo = { ids: number[] }
    type FindSortedIds = (todo: Todo) => number[]

    expect(map(sort, [[3, 1], [2]])).type.toBe<number[][]>()

    // The declared type gives the pipe its input, and the bare sort its item
    const findSortedIds: FindSortedIds = pipe(read("ids"), sort)

    expect(findSortedIds).type.toBe<FindSortedIds>()
  })
})

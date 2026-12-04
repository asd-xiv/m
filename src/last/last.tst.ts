import { expect, test, describe } from "tstyche"

import { last, tail } from "./last.js"
import type { LastItem } from "../../types/array.js"
import { filter } from "../filter/filter.js"
import { isSomething } from "../is/is.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { split } from "../split/split.js"

describe("last", () => {
  test("last - uncurried", () => {
    expect(last([1, 2, 3])).type.toBe<number | undefined>()
    expect(last([] as number[])).type.toBe<number | undefined>()
    expect(last([{ id: 1 }, { id: 2 }])).type.toBe<{ id: number } | undefined>()

    const input = [1, 2, 3] as const

    expect(last(input)).type.toBe<3>()

    const readonlyInput: readonly string[] = ["a", "b"]

    expect(last(readonlyInput)).type.toBe<string | undefined>()

    expect(last("xyz")).type.toBe<string | undefined>()
  })

  test("last - tuple input", () => {
    {
      // a tuple that ends with an item is never empty
      const counted: [...string[], number] = ["a", "b", 2]
      const pair: [number, string] = [1, "a"]

      expect(last(counted)).type.toBe<number>()
      expect(last(pair)).type.toBe<string>()
    }

    // an empty tuple has no last item
    expect<LastItem<readonly []>>().type.toBe<undefined>()

    {
      // with `noUncheckedIndexedAccess`, a row can be missing
      const lines: string[][] = [["a", "b"]]

      expect(last(lines[0] ?? [])).type.toBe<string | undefined>()
    }
  })

  test("last - as a step", () => {
    {
      // on rows that end with a count, the step below gets a number
      const rows: [...string[], number][] = [["a", "b", 2]]

      expect(filter([last, (n: number) => n > 1], rows)).type.toBe<
        [...string[], number][]
      >()
      expect(map(last, rows)).type.toBe<number[]>()
    }

    {
      const rows = [[1, 2], [3]]

      expect(map(last, rows)).type.toBe<(number | undefined)[]>()
      expect(map(last, ["ab", "cd"])).type.toBe<(string | undefined)[]>()
    }

    expect(map([split("/"), last], ["a/b"])).type.toBe<(string | undefined)[]>()
    expect(pipe(split("@"), last)("a@b")).type.toBe<string | undefined>()
    expect(pipe(filter(isSomething), last)([1, undefined, 2])).type.toBe<
      number | undefined
    >()
  })

  test("last - invalid input", () => {
    // @ts-expect-error Argument of type ... is not assignable to parameter of type ...
    last(42)
    // @ts-expect-error Object literal may only specify known properties, and 'a' does not exist in type 'readonly unknown[]'.
    last({ a: 1 })
  })

  test("last - aliases", () => {
    expect(tail([1, 2, 3])).type.toBe<number | undefined>()
    expect(tail("xyz")).type.toBe<string | undefined>()
  })
})

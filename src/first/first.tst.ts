import { describe, expect, test } from "tstyche"

import { first, head } from "./first.js"
import type { FirstItem } from "../../types/array.js"
import { filter } from "../filter/filter.js"
import { isSomething } from "../is/is.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { split } from "../split/split.js"

describe("first", () => {
  test("first - uncurried", () => {
    expect(first([1, 2, 3])).type.toBe<number | undefined>()
    expect(first([] as number[])).type.toBe<number | undefined>()
    expect(first([{ id: 1 }, { id: 2 }])).type.toBe<
      { id: number } | undefined
    >()

    const input = [1, 2, 3] as const

    expect(first(input)).type.toBe<1>()

    const readonlyInput: readonly string[] = ["a", "b"]

    expect(first(readonlyInput)).type.toBe<string | undefined>()

    expect(first("xyz")).type.toBe<string | undefined>()
  })

  test("first - tuple input", () => {
    {
      // a tuple that starts with an item is never empty
      const group: [string, ...string[]] = ["@example", "useThing()"]
      const pair: [number, string] = [1, "a"]

      expect(first(group)).type.toBe<string>()
      expect(first(pair)).type.toBe<number>()
    }

    // an empty tuple has no first item
    expect<FirstItem<readonly []>>().type.toBe<undefined>()

    {
      // with `noUncheckedIndexedAccess`, a row can be missing
      const lines: string[][] = [["a", "b"]]

      expect(first(lines[0] ?? [])).type.toBe<string | undefined>()
    }
  })

  test("first - as a step", () => {
    {
      // on groups that are never empty, the step below gets a string
      const groups: [string, ...string[]][] = [["@example", "useThing()"]]

      expect(
        filter([first, (s: string) => s.startsWith("@example")], groups)
      ).type.toBe<[string, ...string[]][]>()
      expect(map(first, groups)).type.toBe<string[]>()
    }

    {
      const rows = [[1, 2], [3]]

      expect(map(first, rows)).type.toBe<(number | undefined)[]>()
      expect(map(first, ["ab", "cd"])).type.toBe<(string | undefined)[]>()
    }

    expect(map([split("/"), first], ["a/b"])).type.toBe<
      (string | undefined)[]
    >()
    expect(pipe(split(","), first)("a,b")).type.toBe<string | undefined>()
    expect(pipe(filter(isSomething), first)([1, undefined, 2])).type.toBe<
      number | undefined
    >()
  })

  test("first - invalid input", () => {
    // @ts-expect-error Argument of type ... is not assignable to parameter of type ...
    first(42)
    // @ts-expect-error Object literal may only specify known properties, and 'a' does not exist in type 'readonly unknown[]'.
    first({ a: 1 })
  })

  test("first - aliases", () => {
    expect(head([1, 2, 3])).type.toBe<number | undefined>()
    expect(head("xyz")).type.toBe<string | undefined>()
  })
})

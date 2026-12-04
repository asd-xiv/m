import { describe, expect, test } from "tstyche"

import { startsWith } from "./starts-with.js"
import { filter } from "../filter/filter.js"

describe("startsWith", () => {
  test("startsWith - uncurried", () => {
    // given [a string prefix and a string input] should [return a boolean]
    {
      expect(startsWith("@", "@throws {Error}")).type.toBe<boolean>()
    }

    // given [an array prefix and an array input] should [return a boolean]
    {
      expect(startsWith([1, 2], [1, 2, 3])).type.toBe<boolean>()
    }

    // given [an empty array prefix] should [take an array of any items]
    {
      expect(startsWith([], [1])).type.toBe<boolean>()
    }

    // given [a tuple of literals as prefix] should [take an array of strings]
    {
      const tags = ["@param", "@returns"] as const
      const lines: readonly string[] = ["@param", "@returns", "User"]

      expect(startsWith(tags, lines)).type.toBe<boolean>()
    }
  })

  test("startsWith - curried", () => {
    // given [a string prefix] should [return a step that takes a string]
    {
      expect(startsWith("@")).type.toBe<(input: string) => boolean>()
    }

    // given [an array prefix] should [return a step that takes the same items]
    {
      expect(startsWith([1])).type.toBe<(input: readonly number[]) => boolean>()
    }

    // given [a step at the end of a filter pipe] should [keep the groups]
    {
      // you only need to type the 1st function in the pipe chain, the rest
      // will get inferred
      const pickTag = (group: [string, ...string[]]) => group[0]
      const groups: [string, ...string[]][] = [
        ["@example", "useThing()"],
        ["@throws {Error}"],
      ]

      expect(filter([pickTag, startsWith("@example")])(groups)).type.toBe<
        [string, ...string[]][]
      >()
    }
  })

  test("startsWith - invalid input", () => {
    // given [no argument] should [reject the call]
    {
      // @ts-expect-error Expected 1-2 arguments, but got 0
      startsWith()
    }

    // given [a number as prefix] should [reject it]
    {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'
      startsWith(42, "abc")
    }

    // given [a string prefix and an array input] should [reject the input]
    {
      // @ts-expect-error ... type 'string[]' is not assignable to ... type 'string'
      startsWith("a", ["a", "b"])
    }

    // given [an array prefix and a string input] should [reject the input]
    {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly unknown[]'
      startsWith([1], "abc")
    }

    // given [number items in the prefix, string items in the input] should [reject the prefix]
    {
      // @ts-expect-error Type 'number' is not assignable to type 'string'
      startsWith([1], ["a"])
    }

    // given [an array input to a string step] should [reject the input]
    {
      // @ts-expect-error ... type 'string[]' is not assignable to ... type 'string'
      startsWith("@")(["@a"])
    }

    // given [string items to a step of numbers] should [reject the items]
    {
      // @ts-expect-error Type 'string' is not assignable to type 'number'
      startsWith([1])(["a"])
    }

    // given [a prefix that may be a string or an array] should [reject any input]
    {
      const hasTag = (tag: string | string[]) =>
        // @ts-expect-error ... type '"@param id"' is not assignable to ... type 'never'
        startsWith(tag, "@param id")

      expect(hasTag).type.toBe<(tag: string | string[]) => boolean>()
    }
  })
})

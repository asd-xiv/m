import { describe, expect, test } from "tstyche"

import { endsWith } from "./ends-with.js"
import { filter } from "../filter/filter.js"

describe("endsWith", () => {
  test("endsWith - uncurried", () => {
    // given [a string suffix and a string input] should [return a boolean]
    {
      expect(endsWith(".ts", "src/index.ts")).type.toBe<boolean>()
    }

    // given [an array suffix and an array input] should [return a boolean]
    {
      expect(endsWith([2, 3], [1, 2, 3])).type.toBe<boolean>()
    }

    // given [an empty array suffix] should [take an array of any items]
    {
      expect(endsWith([], [1])).type.toBe<boolean>()
    }

    // given [a tuple of literals as suffix] should [take an array of strings]
    {
      const extensions = ["d", "ts"] as const
      const segments: readonly string[] = ["index", "d", "ts"]

      expect(endsWith(extensions, segments)).type.toBe<boolean>()
    }
  })

  test("endsWith - curried", () => {
    // given [a string suffix] should [return a step that takes a string]
    {
      expect(endsWith(".ts")).type.toBe<(input: string) => boolean>()
    }

    // given [an array suffix] should [return a step that takes the same items]
    {
      expect(endsWith([1])).type.toBe<(input: readonly number[]) => boolean>()
    }

    // given [a step at the end of a filter pipe] should [keep the items]
    {
      // you only need to type the 1st function in the pipe chain, the rest
      // will get inferred
      const pickName = (file: { name: string }) => file.name
      const files = [{ name: "index.ts" }, { name: "README.md" }]

      expect(filter([pickName, endsWith(".ts")])(files)).type.toBe<
        { name: string }[]
      >()
    }
  })

  test("endsWith - invalid input", () => {
    // given [no argument] should [reject the call]
    {
      // @ts-expect-error Expected 1-2 arguments, but got 0
      endsWith()
    }

    // given [a number as suffix] should [reject it]
    {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'
      endsWith(42, "abc")
    }

    // given [a string suffix and an array input] should [reject the input]
    {
      // @ts-expect-error ... type 'string[]' is not assignable to ... type 'string'
      endsWith("a", ["b", "a"])
    }

    // given [an array suffix and a string input] should [reject the input]
    {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly unknown[]'
      endsWith([1], "abc")
    }

    // given [number items in the suffix, string items in the input] should [reject the suffix]
    {
      // @ts-expect-error Type 'number' is not assignable to type 'string'
      endsWith([1], ["a"])
    }

    // given [an array input to a string step] should [reject the input]
    {
      // @ts-expect-error ... type 'string[]' is not assignable to ... type 'string'
      endsWith(".ts")(["index.ts"])
    }

    // given [string items to a step of numbers] should [reject the items]
    {
      // @ts-expect-error Type 'string' is not assignable to type 'number'
      endsWith([1])(["a"])
    }

    // given [a suffix that may be a string or an array] should [reject any input]
    {
      const hasExtension = (extension: string | string[]) =>
        // @ts-expect-error ... type '"index.ts"' is not assignable to ... type 'never'
        endsWith(extension, "index.ts")

      expect(hasExtension).type.toBe<
        (extension: string | string[]) => boolean
      >()
    }
  })
})

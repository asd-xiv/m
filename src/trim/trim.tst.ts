import { describe, expect, test } from "tstyche"

import { trim } from "./trim.js"
import { map } from "../map/map.js"

describe("trim", () => {
  test("trim - uncurried", () => {
    // given [an input] should [return a string]
    {
      expect(trim(" lorem ")).type.toBe<string>()
    }

    // given [options and an input] should [return a string]
    {
      expect(trim({ chars: "-" }, "-lorem-")).type.toBe<string>()
      expect(trim({}, " lorem ")).type.toBe<string>()
    }
  })

  test("trim - curried", () => {
    // given [options only] should [return a step that takes an input]
    {
      expect(trim({ chars: "/" })).type.toBe<(text: string) => string>()
    }

    // given [trim as a map step] should [return a string array]
    {
      expect(map(trim, [" a ", " b"])).type.toBe<string[]>()
    }
  })

  test("trim - invalid input", () => {
    // given [no argument] should [reject the call]
    {
      // @ts-expect-error Expected 1-2 arguments, but got 0.
      trim()
    }

    // given [a number as input] should [reject it]
    {
      // @ts-expect-error Argument of type 'number' is not assignable to ...
      trim(123)
    }

    // given [a string as options] should [reject it]
    {
      // @ts-expect-error Type '"-"' has no properties in common with type 'TrimOptions'.
      trim("-", "hello")
    }

    // given [a number as chars] should [reject it]
    {
      // @ts-expect-error Type 'number' is not assignable to type 'string'.
      trim({ chars: 1 }, "hello")
    }

    // given [a number as chars, curried] should [reject it]
    {
      // @ts-expect-error No overload matches this call.
      trim({ chars: 1 })
    }

    // given [a number as input after options] should [reject it]
    {
      // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'string'.
      trim({}, 123)
    }
  })
})

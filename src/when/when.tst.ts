import { expect, test, describe } from "tstyche"

import { when } from "./when.js"
import { isNothing, isString } from "../is/is.js"
import { map } from "../map/map.js"
import { trim } from "../trim/trim.js"

const isOdd = (input: number): boolean => input % 2 !== 0
const inc = (input: number): number => input + 1
const dec = (input: number): number => input - 1
const toString = (input: number): string => String(input)

describe("when", () => {
  test("when - uncurried", () => {
    expect(when(isOdd, inc, dec, 5)).type.toBe<number>()
    expect(when(isOdd, toString, dec, 5)).type.toBe<string | number>()

    {
      // A type guard narrows the input of thenFn, and elseFn gets the rest
      const addOne = (input: number): number => input + 1
      const idOrName = " ana " as string | number

      expect(when(isString, trim, addOne, idOrName)).type.toBe<
        string | number
      >()
    }
  })

  test("when - curried", () => {
    expect(when(isOdd, inc, dec)).type.toBe<(input: number) => number>()
    expect(when(isOdd, inc, dec)(5)).type.toBe<number>()

    expect(when(isOdd, toString, dec)).type.toBe<
      (input: number) => string | number
    >()

    // 2-arg curried: else defaults to identity
    expect(when(isOdd, inc)).type.toBe<(input: number) => number>()
    expect(when(isOdd, inc)(5)).type.toBe<number>()

    {
      // A type guard narrows the input of thenFn. Each other input passes
      // through with its own type
      expect(map(when(isString, trim), [" ana ", "bo "])).type.toBe<string[]>()
      expect(map(when(isString, trim), [" ana ", 7])).type.toBe<
        (string | number)[]
      >()
      expect(map(when(isNothing, "none"), ["ana", null])).type.toBe<string[]>()
    }

    {
      // The step takes any value, eg. as the step of a walk
      type Step = (value: unknown) => unknown

      expect<Step>().type.toBeAssignableFrom(when(isString, trim))
      expect<Step>().type.toBeAssignableFrom(when(isString, trim, String))
    }
  })

  test("when - invalid input", () => {
    // @ts-expect-error Argument of type ... is not assignable to parameter of type ...
    when(() => 1, "yes", "no", 5)

    // @ts-expect-error Expected 2-4 arguments, but got 1.
    when(isOdd)

    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type ...
    when(42, inc, dec, 5)

    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type ...
    when("foo", inc, dec, 5)

    {
      // elseFn takes only numbers, so the step cannot take any value
      const addOne = (input: number): number => input + 1
      type Step = (value: unknown) => unknown

      expect<Step>().type.not.toBeAssignableFrom(when(isString, trim, addOne))

      // elseFn gets the rest of the input, here a number, so fix elseFn.
      // TypeScript 6 names elseFn in its first overload. TypeScript 7 reports
      // only the last overload with 4 parameters, which names thenFn:
      //   Argument of type 'TrimFn' is not assignable to parameter of type
      //   'AnyMorphism[] | UnaryMorphism<string | number, string>'
      // @ts-expect-error ... 'TrimFn' is not assignable to ... 'AnyMorphism[] | UnaryMorphism<string | number, string>'
      when(isString, trim, (input: string) => input, " ana " as string | number)
    }
  })
})

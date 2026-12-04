import test from "tape"

import { endsWith } from "./ends-with.js"
import { filter } from "../filter/filter.js"

test("endsWith - valid", t => {
  t.equal(
    endsWith(".ts", "src/index.ts"),
    true,
    "given [a string that ends with the suffix] should [return true]"
  )

  t.equal(
    endsWith(".ts", "index.ts.md"),
    false,
    "given [a string with the suffix before its end] should [return false]"
  )

  t.equal(
    endsWith([2, 3], [1, 2, 3]),
    true,
    "given [an array that ends with the suffix items] should [return true]"
  )

  t.equal(
    endsWith([1, 2], [1, 2, 3]),
    false,
    "given [an array with the suffix items before its end] should [return false]"
  )

  // Curried
  t.equal(
    endsWith(".ts")("cli.ts"),
    true,
    "given [a suffix only] should [return a step that takes the input]"
  )

  t.deepEqual(
    filter(endsWith(".ts"), ["index.ts", "README.md"]),
    ["index.ts"],
    "given [endsWith as a filter step] should [keep the strings that end with the suffix]"
  )

  t.end()
})

test("endsWith - edge", t => {
  t.equal(
    endsWith("a", "aba"),
    true,
    "given [a string suffix that also occurs before the end] should [return true]"
  )

  t.equal(
    endsWith([1], [1, 2, 1]),
    true,
    "given [an array suffix that also occurs before the end] should [return true]"
  )

  t.equal(
    endsWith("", "abc"),
    true,
    "given [an empty string suffix] should [return true]"
  )

  t.equal(
    endsWith([], [1]),
    true,
    "given [an empty array suffix] should [return true]"
  )

  t.equal(
    endsWith("abcd", "bcd"),
    false,
    "given [a string suffix longer than the input] should [return false]"
  )

  t.equal(
    endsWith([1, 2], [2]),
    false,
    "given [an array suffix longer than the input] should [return false]"
  )

  t.equal(
    endsWith([Number.NaN], [1, Number.NaN]),
    true,
    "given [NaN in the suffix and the input] should [compare them with SameValueZero]"
  )

  t.end()
})

test("endsWith - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'
      endsWith(42, "abc")
    },
    /@asd14\/m\/endsWith: expected 'suffix' to be 'String' or 'Array', got 'Number'/,
    "given [a number as suffix] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'
      endsWith(42)
    },
    /@asd14\/m\/endsWith: expected 'suffix' to be 'String' or 'Array', got 'Number'/,
    "given [a number as suffix, curried] should [throw before it gets the input]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'string[]' is not assignable to ... type 'string'
      endsWith("a", ["b", "a"])
    },
    /@asd14\/m\/endsWith: expected 'input' to be 'String', got 'Array'/,
    "given [a string suffix and an array input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly unknown[]'
      endsWith([1], "abc")
    },
    /@asd14\/m\/endsWith: expected 'input' to be 'Array', got 'String'/,
    "given [an array suffix and a string input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string'
      endsWith(".ts")(42)
    },
    /@asd14\/m\/endsWith: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.end()
})

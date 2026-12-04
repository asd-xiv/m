import test from "tape"

import { startsWith } from "./starts-with.js"
import { filter } from "../filter/filter.js"

test("startsWith - valid", t => {
  t.equal(
    startsWith("@", "@throws {Error}"),
    true,
    "given [a string that starts with the prefix] should [return true]"
  )

  t.equal(
    startsWith("@", "lorem @ipsum"),
    false,
    "given [a string with the prefix after its start] should [return false]"
  )

  t.equal(
    startsWith([1, 2], [1, 2, 3]),
    true,
    "given [an array that starts with the prefix items] should [return true]"
  )

  t.equal(
    startsWith([2, 3], [1, 2, 3]),
    false,
    "given [an array with the prefix items after its start] should [return false]"
  )

  // Curried
  t.equal(
    startsWith("@")("@x"),
    true,
    "given [a prefix only] should [return a step that takes the input]"
  )

  t.deepEqual(
    filter(startsWith("@"), ["@a", "b"]),
    ["@a"],
    "given [startsWith as a filter step] should [keep the strings that start with the prefix]"
  )

  t.end()
})

test("startsWith - edge", t => {
  t.equal(
    startsWith("", "abc"),
    true,
    "given [an empty string prefix] should [return true]"
  )

  t.equal(
    startsWith([], [1]),
    true,
    "given [an empty array prefix] should [return true]"
  )

  t.equal(
    startsWith("abcd", "abc"),
    false,
    "given [a string prefix longer than the input] should [return false]"
  )

  t.equal(
    startsWith([1, 2], [1]),
    false,
    "given [an array prefix longer than the input] should [return false]"
  )

  t.equal(
    startsWith([Number.NaN], [Number.NaN, 1]),
    true,
    "given [NaN in the prefix and the input] should [compare them with SameValueZero]"
  )

  t.end()
})

test("startsWith - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'
      startsWith(42, "abc")
    },
    /@asd14\/m\/startsWith: expected 'prefix' to be 'String' or 'Array', got 'Number'/,
    "given [a number as prefix] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | readonly unknown[]'
      startsWith(42)
    },
    /@asd14\/m\/startsWith: expected 'prefix' to be 'String' or 'Array', got 'Number'/,
    "given [a number as prefix, curried] should [throw before it gets the input]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'string[]' is not assignable to ... type 'string'
      startsWith("a", ["a", "b"])
    },
    /@asd14\/m\/startsWith: expected 'input' to be 'String', got 'Array'/,
    "given [a string prefix and an array input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly unknown[]'
      startsWith([1], "abc")
    },
    /@asd14\/m\/startsWith: expected 'input' to be 'Array', got 'String'/,
    "given [an array prefix and a string input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string'
      startsWith("@")(42)
    },
    /@asd14\/m\/startsWith: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.end()
})

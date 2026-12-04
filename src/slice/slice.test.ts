import test from "tape"

import { slice } from "./slice.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { split } from "../split/split.js"

test("slice - uncurried", t => {
  t.equal(
    slice(1, 3, "abcd"),
    "bc",
    "given [indices 1 and 3 and a string] should [return the code units at 1 and 2]"
  )

  t.deepEqual(
    slice(1, 3, [1, 2, 3, 4]),
    [2, 3],
    "given [indices 1 and 3 and an array] should [return the items at 1 and 2]"
  )

  t.equal(
    slice(-2, Infinity, "abcd"),
    "cd",
    "given [a negative from, Infinity as to and a string] should [return the last two code units]"
  )

  t.deepEqual(
    slice(-2, Infinity, [1, 2, 3, 4]),
    [3, 4],
    "given [a negative from, Infinity as to and an array] should [return the last two items]"
  )

  t.equal(
    slice(0, -1, "abcd"),
    "abc",
    "given [a negative to] should [leave out the last code unit]"
  )

  t.deepEqual(
    slice(-Infinity, 2, [1, 2, 3]),
    [1, 2],
    "given [-Infinity as from] should [cut from the start]"
  )

  t.equal(
    slice(1, 10, "abc"),
    "bc",
    "given [a to past the end] should [cut up to the end]"
  )

  t.equal(
    slice(2, 1, "abcd"),
    "",
    "given [a from after to and a string] should [return an empty string]"
  )

  t.deepEqual(
    slice(2, 1, [1, 2, 3, 4]),
    [],
    "given [a from after to and an array] should [return an empty array]"
  )

  t.equal(
    slice(0, 2, ""),
    "",
    "given [an empty string] should [return an empty string]"
  )

  t.deepEqual(
    slice(0, 2, []),
    [],
    "given [an empty array] should [return an empty array]"
  )

  t.equal(
    slice(0, 1, "👍"),
    "\uD83D",
    "given [an emoji of two code units] should [cut it in half]"
  )

  {
    const input: readonly number[] = Object.freeze([1, 2, 3])
    const result = slice(0, Infinity, input)

    t.deepEqual(
      result,
      [1, 2, 3],
      "given [indices 0 and Infinity] should [return every item]"
    )

    t.notEqual(
      result,
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.end()
})

test("slice - curried", t => {
  t.equal(
    slice(1, 3)("abcd"),
    "bc",
    "given [indices 1 and 3 and a string, curried] should [return the code units at 1 and 2]"
  )

  t.deepEqual(
    slice(1, 3)([1, 2, 3, 4]),
    [2, 3],
    "given [indices 1 and 3 and an array, curried] should [return the items at 1 and 2]"
  )

  t.deepEqual(
    map(slice(0, 4), ["2026-12-03", "2025-01-15"]),
    ["2026", "2025"],
    "given [slice as a map step] should [cut each string]"
  )

  t.deepEqual(
    map([slice(1, 3), join("-")], [["a", "b", "c"]]),
    ["b-c"],
    "given [slice in an array of steps] should [pass the cut array to the next step]"
  )

  // In a pipe
  t.deepEqual(
    pipe(split(","), slice(0, 2))("a,b,c"),
    ["a", "b"],
    "given [slice after split, in a pipe] should [cut the array split returns]"
  )

  t.end()
})

test("slice - invalid input", t => {
  t.throws(
    // @ts-expect-error Expected 2-3 arguments, but got 1
    () => slice(1),
    /expected 'to' to be 'Number', got 'Undefined'/,
    "given [only from] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error Expected 2-3 arguments, but got 0
    () => slice(),
    /expected 'from' to be 'Number', got 'Undefined'/,
    "given [no arguments] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    () => slice("1", 3, "abcd"),
    /expected 'from' to be 'Number', got 'String'/,
    "given [a string as from] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'string' is not assignable to ... type 'number'
    () => slice(1, "3", "abcd"),
    /expected 'to' to be 'Number', got 'String'/,
    "given [a string as to] should [throw TypeError]"
  )

  t.throws(
    () => slice(1.5, 3, "abcd"),
    /expected 'from' to be 'Integer' or 'Infinity', got '1.5'/,
    "given [a fractional from] should [throw TypeError]"
  )

  t.throws(
    () => slice(1, 2.5, "abcd"),
    /expected 'to' to be 'Integer' or 'Infinity', got '2.5'/,
    "given [a fractional to] should [throw TypeError]"
  )

  t.throws(
    () => slice(Number.NaN, 3, "abcd"),
    /expected 'from' to be 'Integer' or 'Infinity', got 'NaN'/,
    "given [NaN as from] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      slice(1, 3, 42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      slice(1, 3)(42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'undefined' is not assignable to ... type 'Sequence'
      slice(1, 3, undefined)
    },
    /expected 'input' to be 'String' or 'Array', got 'Undefined'/,
    "given [undefined as input] should [throw TypeError, not return a step]"
  )

  t.end()
})

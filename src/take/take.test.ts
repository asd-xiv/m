import test from "tape"

import { take } from "./take.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"

test("take - uncurried", t => {
  t.deepEqual(
    take(2, [1, 2, 3]),
    [1, 2],
    "given [count of 2 and a 3-element array, uncurried] should [return the first two elements]"
  )

  t.deepEqual(
    take(0, [1, 2, 3]),
    [],
    "given [count of 0] should [return empty array]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      take(1, input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    take(2, "abc"),
    "ab",
    "given [count of 2 and a string, uncurried] should [return the first two code units]"
  )

  t.equal(
    take(0, "abc"),
    "",
    "given [count of 0 and a string] should [return an empty string]"
  )

  t.equal(
    take(1, "👍"),
    "\uD83D",
    "given [an emoji of two code units] should [cut it in half]"
  )

  t.end()
})

test("take - curried", t => {
  t.deepEqual(
    take(2)([1, 2, 3]),
    [1, 2],
    "given [count of 2 and a 3-element array, curried] should [return the first two elements]"
  )

  t.deepEqual(
    take(3)([1, 2, 3]),
    [1, 2, 3],
    "given [count equal to array length] should [return a copy of the array]"
  )

  t.deepEqual(
    take(5)([1, 2, 3]),
    [1, 2, 3],
    "given [count greater than array length] should [return a copy of the array]"
  )

  t.deepEqual(
    take(0)([1, 2, 3]),
    [],
    "given [count of 0] should [return empty array]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      take(1)(input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    take(2)("abc"),
    "ab",
    "given [count of 2 and a string, curried] should [return the first two code units]"
  )

  t.equal(
    take(5)("abc"),
    "abc",
    "given [count greater than string length] should [return the whole string]"
  )

  t.deepEqual(
    map(take(1), [
      [1, 2],
      [3, 4],
    ]),
    [[1], [3]],
    "given [take(1) as a map step] should [take the first item of each array]"
  )

  t.deepEqual(
    map(take(1), ["ab", "cd"]),
    ["a", "c"],
    "given [take(1) as a map step and strings] should [take the first code unit of each string]"
  )

  // In a pipe
  t.equal(
    pipe(join(" "), take(7))(["@throws", "{Error}"]),
    "@throws",
    "given [take after join, in a pipe] should [take from the joined string]"
  )

  t.end()
})

test("take - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      take("2", [1, 2, 3])
    },
    /expected 'count' to be 'Number', got 'String'/,
    "given [a string as count] should [throw TypeError]"
  )

  t.throws(
    () => take(1.5, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '1.5'/,
    "given [a fractional count] should [throw TypeError]"
  )

  t.throws(
    () => take(-1, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '-1'/,
    "given [a negative count] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      take(1, 42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      take(1)(42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... 'number[]' is not assignable to parameter of type 'number'
      take([1, 2, 3])
    },
    /@asd14\/m\/take: expected 'count' to be 'Number', got 'Array'/,
    "given [the input alone] should [throw, use first for one item]"
  )

  t.end()
})

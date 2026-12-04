import test from "tape"

import { takeLast } from "./take-last.js"
import { join } from "../../join/join.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"

test("takeLast - uncurried", t => {
  t.deepEqual(
    takeLast(2, [1, 2, 3]),
    [2, 3],
    "given [count of 2 and a 3-element array, uncurried] should [return the last two elements]"
  )

  t.deepEqual(
    takeLast(0, [1, 2, 3]),
    [],
    "given [count of 0] should [return empty array]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      takeLast(1, input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    takeLast(2, "abc"),
    "bc",
    "given [count of 2 and a string, uncurried] should [return the last two code units]"
  )

  t.equal(
    takeLast(0, "abc"),
    "",
    "given [count of 0 and a string] should [return an empty string]"
  )

  t.end()
})

test("takeLast - curried", t => {
  t.deepEqual(
    takeLast(2)([1, 2, 3]),
    [2, 3],
    "given [count of 2 and a 3-element array, curried] should [return the last two elements]"
  )

  t.deepEqual(
    takeLast(3)([1, 2, 3]),
    [1, 2, 3],
    "given [count equal to array length] should [return a copy of the array]"
  )

  t.deepEqual(
    takeLast(5)([1, 2, 3]),
    [1, 2, 3],
    "given [count greater than array length] should [return a copy of the array]"
  )

  t.deepEqual(
    takeLast(0)([1, 2, 3]),
    [],
    "given [count of 0] should [return empty array]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      takeLast(1)(input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    takeLast(2)("abc"),
    "bc",
    "given [count of 2 and a string, curried] should [return the last two code units]"
  )

  t.equal(
    takeLast(5)("abc"),
    "abc",
    "given [count greater than string length] should [return the whole string]"
  )

  t.deepEqual(
    map(takeLast(1), [
      [1, 2],
      [3, 4],
    ]),
    [[2], [4]],
    "given [takeLast(1) as a map step] should [take the last item of each array]"
  )

  t.deepEqual(
    map(takeLast(1), ["ab", "cd"]),
    ["b", "d"],
    "given [takeLast(1) as a map step and strings] should [take the last code unit of each string]"
  )

  // In a pipe
  t.equal(
    pipe(join(" "), takeLast(7))(["@throws", "{Error}"]),
    "{Error}",
    "given [takeLast after join, in a pipe] should [take from the joined string]"
  )

  t.end()
})

test("takeLast - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      takeLast("2", [1, 2, 3])
    },
    /expected 'count' to be 'Number', got 'String'/,
    "given [a string as count] should [throw TypeError]"
  )

  t.throws(
    () => takeLast(1.5, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '1.5'/,
    "given [a fractional count] should [throw TypeError]"
  )

  t.throws(
    () => takeLast(-1, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '-1'/,
    "given [a negative count] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      takeLast(1, 42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      takeLast(1)(42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... 'number[]' is not assignable to parameter of type 'number'
      takeLast([1, 2, 3])
    },
    /@asd14\/m\/takeLast: expected 'count' to be 'Number', got 'Array'/,
    "given [the input alone] should [throw, use last for one item]"
  )

  t.end()
})

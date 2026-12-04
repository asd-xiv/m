import test from "tape"

import { drop } from "./drop.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"

test("drop - uncurried", t => {
  t.deepEqual(
    drop(2, [1, 2, 3]),
    [3],
    "given [count of 2 and a 3-element array, uncurried] should [return the last element only]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      drop(1, input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    drop(1, "abc"),
    "bc",
    "given [count of 1 and a string, uncurried] should [return all but the first code unit]"
  )

  t.equal(
    drop(2, "abc"),
    "c",
    "given [count of 2 and a string, uncurried] should [return the last code unit only]"
  )

  t.equal(
    drop(0, "abc"),
    "abc",
    "given [count of 0 and a string] should [return the whole string]"
  )

  t.end()
})

test("drop - curried", t => {
  t.deepEqual(
    drop(2)([1, 2, 3]),
    [3],
    "given [count of 2 and a 3-element array, curried] should [return the last element only]"
  )

  t.deepEqual(
    drop(3)([1, 2, 3]),
    [],
    "given [count equal to array length] should [return empty array]"
  )

  t.deepEqual(
    drop(5)([1, 2, 3]),
    [],
    "given [count greater than array length] should [return empty array]"
  )

  t.deepEqual(
    drop(0)([1, 2, 3]),
    [1, 2, 3],
    "given [count of 0] should [return a copy of the array]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      drop(1)(input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    drop(2)("abc"),
    "c",
    "given [count of 2 and a string, curried] should [return the last code unit only]"
  )

  t.equal(
    drop(5)("abc"),
    "",
    "given [count greater than string length] should [return an empty string]"
  )

  t.deepEqual(
    map(drop(1), [
      [1, 2],
      [3, 4],
    ]),
    [[2], [4]],
    "given [drop(1) as a map step] should [drop the first item of each array]"
  )

  t.deepEqual(
    map(drop(1), ["ab", "cd"]),
    ["b", "d"],
    "given [drop(1) as a map step and strings] should [drop the first code unit of each string]"
  )

  // In a pipe
  t.equal(
    pipe(join(" "), drop(8))(["@throws", "{Error}"]),
    "{Error}",
    "given [drop after join, in a pipe] should [drop from the joined string]"
  )

  t.end()
})

test("drop - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      drop("2", [1, 2, 3])
    },
    /expected 'count' to be 'Number', got 'String'/,
    "given [a string as count] should [throw TypeError]"
  )

  t.throws(
    () => drop(1.5, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '1.5'/,
    "given [a fractional count] should [throw TypeError]"
  )

  t.throws(
    () => drop(-1, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '-1'/,
    "given [a negative count] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      drop(1, 42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      drop(1)(42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... 'number[]' is not assignable to parameter of type 'number'
      drop([1, 2, 3])
    },
    /@asd14\/m\/drop: expected 'count' to be 'Number', got 'Array'/,
    "given [the input alone] should [throw, use first for one item]"
  )

  t.end()
})

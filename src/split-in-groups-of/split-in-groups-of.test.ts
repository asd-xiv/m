import test from "tape"

import { splitInGroupsOf } from "./split-in-groups-of.js"
import { join } from "../join/join.js"
import { pipe } from "../pipe/pipe.js"
import { trim } from "../trim/trim.js"

test("splitInGroupsOf - uncurried", t => {
  t.deepEqual(
    splitInGroupsOf(2, [1, 2, 3, 4]),
    [
      [1, 2],
      [3, 4],
    ],
    "given [size 2, 4-element array] should [return 2 groups of 2]"
  )

  t.deepEqual(
    splitInGroupsOf(3, [1, 2, 3, 4]),
    [[1, 2, 3], [4]],
    "given [size 3, 4-element array] should [return group of 3 and group of 1]"
  )

  t.deepEqual(
    splitInGroupsOf(4, [1, 2, 3, 4]),
    [[1, 2, 3, 4]],
    "given [size equal to array length] should [return single group]"
  )

  t.deepEqual(
    splitInGroupsOf(10, [1, 2, 3]),
    [[1, 2, 3]],
    "given [size larger than array length] should [return single group with all elements]"
  )

  t.deepEqual(
    splitInGroupsOf(2, []),
    [],
    "given [empty array] should [return empty array]"
  )

  {
    const input: readonly number[] = [1, 2, 3]
    const output = splitInGroupsOf(2, input)

    t.deepEqual(
      [output, input],
      [
        [[1, 2], [3]],
        [1, 2, 3],
      ],
      "given [a readonly array] should [return new groups and leave the input alone]"
    )
  }

  t.deepEqual(
    splitInGroupsOf(2, "abcde"),
    ["ab", "cd", "e"],
    "given [size 2, 5-unit string] should [return 2 strings of 2 code units and a string of 1]"
  )

  t.deepEqual(
    splitInGroupsOf(10, "abc"),
    ["abc"],
    "given [size larger than string length] should [return single group with the whole string]"
  )

  t.deepEqual(
    splitInGroupsOf(2, ""),
    [],
    "given [empty string] should [return empty array]"
  )

  t.end()
})

test("splitInGroupsOf - curried", t => {
  t.deepEqual(
    splitInGroupsOf(2)([1, 2, 3, 4]),
    [
      [1, 2],
      [3, 4],
    ],
    "given [size 2, curried, 4-element array] should [return 2 groups of 2]"
  )

  t.deepEqual(
    splitInGroupsOf(3)([1, 2, 3, 4]),
    [[1, 2, 3], [4]],
    "given [size 3, curried, 4-element array] should [return group of 3 and group of 1]"
  )

  t.deepEqual(
    splitInGroupsOf(2)("abcde"),
    ["ab", "cd", "e"],
    "given [size 2, curried, 5-unit string] should [return 2 strings of 2 code units and a string of 1]"
  )

  // In a pipe
  t.equal(
    pipe(trim, splitInGroupsOf(4), join(" "))(" 4242424242424242 "),
    "4242 4242 4242 4242",
    "given [splitInGroupsOf after trim, in a pipe] should [split the trimmed string]"
  )

  t.end()
})

test("splitInGroupsOf - invalid input", t => {
  t.throws(
    () => splitInGroupsOf(0, [1, 2, 3]),
    /expected 'size' to be 'PositiveInteger', got '0'/,
    "given [size 0] should [throw TypeError]"
  )

  t.throws(
    () => splitInGroupsOf(-1, [1, 2]),
    /expected 'size' to be 'PositiveInteger', got '-1'/,
    "given [negative size] should [throw TypeError]"
  )

  t.throws(
    () => splitInGroupsOf(1.5, [1, 2]),
    /expected 'size' to be 'PositiveInteger', got '1\.5'/,
    "given [non-integer size] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      splitInGroupsOf("2", [1, 2])
    },
    /expected 'size' to be 'PositiveInteger', got '"2"'/,
    "given [a string as size] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      splitInGroupsOf(2, 42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      splitInGroupsOf(2)(42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.end()
})

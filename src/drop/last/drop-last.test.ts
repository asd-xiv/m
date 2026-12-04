import test from "tape"

import { dropLast } from "./drop-last.js"
import { join } from "../../join/join.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"

test("dropLast - uncurried", t => {
  t.deepEqual(
    dropLast(2, [1, 2, 3]),
    [1],
    "given [count of 2 and a 3-element array, uncurried] should [return first element only]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      dropLast(1, input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    dropLast(1, "abc"),
    "ab",
    "given [count of 1 and a string, uncurried] should [return all but the last code unit]"
  )

  t.equal(
    dropLast(2, "abc"),
    "a",
    "given [count of 2 and a string, uncurried] should [return the first code unit only]"
  )

  t.equal(
    dropLast(0, "abc"),
    "abc",
    "given [count of 0 and a string] should [return the whole string]"
  )

  t.end()
})

test("dropLast - curried", t => {
  t.deepEqual(
    dropLast(2)([1, 2, 3]),
    [1],
    "given [count of 2 and a 3-element array, curried] should [return first element only]"
  )

  t.deepEqual(
    dropLast(3)([1, 2, 3]),
    [],
    "given [count equal to array length] should [return empty array]"
  )

  t.deepEqual(
    dropLast(5)([1, 2, 3]),
    [],
    "given [count greater than array length] should [return empty array]"
  )

  {
    const input = [1, 2, 3]

    t.notEqual(
      dropLast(1)(input),
      input,
      "given [any call] should [return a new array (immutable)]"
    )
  }

  t.equal(
    dropLast(2)("abc"),
    "a",
    "given [count of 2 and a string, curried] should [return the first code unit only]"
  )

  t.equal(
    dropLast(5)("abc"),
    "",
    "given [count greater than string length] should [return an empty string]"
  )

  t.deepEqual(
    map(dropLast(1), [
      [1, 2],
      [3, 4],
    ]),
    [[1], [3]],
    "given [dropLast(1) as a map step] should [drop the last item of each array]"
  )

  t.deepEqual(
    map(dropLast(1), ["ab", "cd"]),
    ["a", "c"],
    "given [dropLast(1) as a map step and strings] should [drop the last code unit of each string]"
  )

  // In a pipe
  t.equal(
    pipe(join(" "), dropLast(8))(["@throws", "{Error}"]),
    "@throws",
    "given [dropLast after join, in a pipe] should [drop from the joined string]"
  )

  t.end()
})

test("dropLast - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing runtime validation
      dropLast("2", [1, 2, 3])
    },
    /expected 'count' to be 'Number', got 'String'/,
    "given [a string as count] should [throw TypeError]"
  )

  t.throws(
    () => dropLast(1.5, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '1.5'/,
    "given [a fractional count] should [throw TypeError]"
  )

  t.throws(
    () => dropLast(-1, [1, 2, 3]),
    /expected 'count' to be 'NonNegativeInteger', got '-1'/,
    "given [a negative count] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      dropLast(1, 42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'Sequence'
      dropLast(1)(42)
    },
    /expected 'input' to be 'String' or 'Array', got 'Number'/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... 'number[]' is not assignable to parameter of type 'number'
      dropLast([1, 2, 3])
    },
    /@asd14\/m\/dropLast: expected 'count' to be 'Number', got 'Array'/,
    "given [the input alone] should [throw, use last for one item]"
  )

  t.end()
})

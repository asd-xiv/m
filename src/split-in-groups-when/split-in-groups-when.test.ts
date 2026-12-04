import test from "tape"

import { splitInGroupsWhen } from "./split-in-groups-when.js"
import { flatten } from "../flatten/flatten.js"
import { isEqual } from "../is-equal/is-equal.js"
import { join } from "../join/join.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { read } from "../read/read.js"

const isOdd = (input: number): boolean => input % 2 !== 0
const isTagLine = (line: string): boolean => line.startsWith("@")

test("splitInGroupsWhen - valid", t => {
  t.deepEqual(
    splitInGroupsWhen(isOdd, [1, 2, 3, 4]),
    [
      [1, 2],
      [3, 4],
    ],
    "given [a match on the first item] should [open the first group, with no empty group before it]"
  )

  t.deepEqual(
    splitInGroupsWhen(isOdd, [2, 1, 3]),
    [[2], [1], [3]],
    "given [an item before the first match] should [put it in the first group]"
  )

  t.deepEqual(
    splitInGroupsWhen(isTagLine, [
      "A hook.",
      "@throws {Error} When the key",
      "  is bound twice",
      "@example",
      "useThing()",
    ]),
    [
      ["A hook."],
      ["@throws {Error} When the key", "  is bound twice"],
      ["@example", "useThing()"],
    ],
    "given [the lines of a JSDoc] should [start a group at each tag line]"
  )

  {
    const blocks = [
      { kind: "h1", text: "Install" },
      { kind: "p", text: "npm i @asd14/m" },
      { kind: "h1", text: "Use" },
    ]

    t.deepEqual(
      splitInGroupsWhen([read("kind"), isEqual("h1")], blocks),
      [
        [
          { kind: "h1", text: "Install" },
          { kind: "p", text: "npm i @asd14/m" },
        ],
        [{ kind: "h1", text: "Use" }],
      ],
      "given [a pipe array] should [split by the composed predicate]"
    )
  }

  {
    const argumentCounts: number[] = []

    splitInGroupsWhen(
      (...params: unknown[]) => {
        argumentCounts.push(params.length)

        return false
      },
      ["a", "b", "c"]
    )

    t.deepEqual(
      argumentCounts,
      [1, 1, 1],
      "given [a predicate] should [call it once per item, the first one included, with the item only]"
    )
  }

  {
    const input = [2, 1, 4, 3, 6]

    t.deepEqual(
      flatten(1, splitInGroupsWhen(isOdd, input)),
      input,
      "given [the groups, flattened one level] should [equal the input]"
    )
  }

  {
    const input: readonly number[] = [2, 1, 3]
    const groups = splitInGroupsWhen(isOdd, input)

    t.deepEqual(
      [groups, input],
      [
        [[2], [1], [3]],
        [2, 1, 3],
      ],
      "given [a readonly array] should [return new groups and leave the input alone]"
    )
  }

  // Curried
  t.deepEqual(
    splitInGroupsWhen(isOdd)([1, 2, 3, 4]),
    [
      [1, 2],
      [3, 4],
    ],
    "given [a predicate only] should [return a step that takes the input]"
  )

  {
    const pickKind = (block: { kind: string }) => block.kind

    t.deepEqual(
      splitInGroupsWhen([pickKind, kind => kind === "h1"])([
        { kind: "h1" },
        { kind: "p" },
        { kind: "h1" },
      ]),
      [[{ kind: "h1" }, { kind: "p" }], [{ kind: "h1" }]],
      "given [a pipe array, curried] should [split by the composed predicate]"
    )
  }

  // In a pipe
  t.deepEqual(
    pipe(
      splitInGroupsWhen((line: string) => line.startsWith("#")),
      map(join("\n"))
    )(["# Install", "npm i", "# Test", "npm test"]),
    ["# Install\nnpm i", "# Test\nnpm test"],
    "given [splitInGroupsWhen as a pipe step] should [pass the groups to the next step]"
  )

  t.end()
})

test("splitInGroupsWhen - edge", t => {
  t.deepEqual(
    splitInGroupsWhen(isOdd, []),
    [],
    "given [an empty array] should [return an empty array]"
  )

  {
    const input = [2, 4]
    const groups = splitInGroupsWhen(isOdd, input)

    t.deepEqual(
      groups,
      [[2, 4]],
      "given [no match] should [return one group with every item]"
    )

    t.notEqual(
      groups[0],
      input,
      "given [no match] should [return a new array, never the input]"
    )
  }

  t.deepEqual(
    splitInGroupsWhen(isOdd, [1, 3, 5]),
    [[1], [3], [5]],
    "given [every item passes] should [put each item in its own group]"
  )

  t.end()
})

test("splitInGroupsWhen - invalid", t => {
  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'UnaryPredicate<number>'
    () => splitInGroupsWhen(42, [1, 2]),
    /^TypeError: @asd14\/m\/splitInGroupsWhen: expected 'fn' to be 'Function' or 'Array', got 'Number'$/,
    "given [a number as fn] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '(number | ((input: number) => boolean))[]' is not assignable to ... type 'UnaryPredicate<unknown>'
    () => splitInGroupsWhen([isOdd, 1]),
    /^TypeError: @asd14\/m\/splitInGroupsWhen: expected 'fn\[1\]' to be 'Function', got 'Number'$/,
    "given [a pipe array with a number, curried] should [throw at the first call]"
  )

  t.throws(
    // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly number[]'
    () => splitInGroupsWhen(isOdd, "1234"),
    /^TypeError: @asd14\/m\/splitInGroupsWhen: expected 'input' to be 'Array', got 'String'$/,
    "given [a string as input] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'readonly number[]'
    () => splitInGroupsWhen(isOdd)(42),
    /^TypeError: @asd14\/m\/splitInGroupsWhen: expected 'input' to be 'Array', got 'Number'$/,
    "given [a number as input, curried] should [throw TypeError]"
  )

  {
    // A predicate passes only when it returns `true`
    const toNumber = (input: number) => input

    t.deepEqual(
      // @ts-expect-error Type 'number' is not assignable to type 'boolean'.
      splitInGroupsWhen(toNumber, [1, 2, 3]),
      [[1, 2, 3]],
      "given [a predicate that returns a truthy number] should [open no new group]"
    )
  }

  t.end()
})

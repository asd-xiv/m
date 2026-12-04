import test from "tape"

import { not } from "./not.js"
import { count } from "../count/count.js"
import { filter } from "../filter/filter.js"
import { filterWith } from "../filter/with/filter-with.js"
import { isSomething } from "../is/is.js"
import { isEqual } from "../is-equal/is-equal.js"
import { map } from "../map/map.js"
import { read } from "../read/read.js"

test("not - a boolean", t => {
  t.equal(not(true), false, "given [true] should [return false]")
  t.equal(not(false), true, "given [false] should [return true]")

  t.deepEqual(
    map(not, [true, false]),
    [false, true],
    "given [a bare not in map] should [flip each boolean]"
  )

  t.end()
})

test("not - a predicate", t => {
  const todos = [
    { id: 1, status: "done", tags: [] },
    { id: 2, status: "open", tags: ["home"] },
  ]

  t.deepEqual(
    filter(not(isSomething), [1, null, 2, undefined]),
    [null, undefined],
    "given [a type guard] should [pass what it fails]"
  )

  t.deepEqual(
    filterWith({ status: not(isEqual("done")) }, todos),
    [{ id: 2, status: "open", tags: ["home"] }],
    "given [a predicate in a matcher] should [pass what it fails]"
  )

  t.deepEqual(
    filterWith({ status: [isEqual("done"), not] }, todos),
    [{ id: 2, status: "open", tags: ["home"] }],
    "given [a bare not as the last step of a pipe array] should [flip its result]"
  )

  t.deepEqual(
    filter(not([read("tags"), count, isEqual(0)]), todos),
    [{ id: 2, status: "open", tags: ["home"] }],
    "given [a pipe array] should [pass what it fails]"
  )

  t.end()
})

test("not - invalid input", t => {
  t.throws(
    // @ts-expect-error No overload matches this call.
    () => not(1),
    /@asd14\/m\/not: expected 'input' to be 'Boolean', 'Function' or 'Array', got 'Number'/,
    "given [a number] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error No overload matches this call.
    () => not(undefined),
    /expected 'input' to be 'Boolean', 'Function' or 'Array', got 'Undefined'/,
    "given [undefined] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error No overload matches this call.
    () => not((value: number) => value)(1),
    /@asd14\/m\/not: expected 'input\(value\)' to be 'Boolean', got 'Number'/,
    "given [a predicate that returns a number] should [throw TypeError naming its call]"
  )

  t.throws(
    // @ts-expect-error No overload matches this call.
    () => not([]),
    /expected 'input' to be 'NonEmpty', got 'Empty'/,
    "given [an empty pipe array] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error No overload matches this call.
    () => not([(value: number) => value > 1, "x"]),
    /expected 'input\[1\]' to be 'Function', got 'String'/,
    "given [a pipe array with a string] should [throw TypeError naming its position]"
  )

  t.end()
})

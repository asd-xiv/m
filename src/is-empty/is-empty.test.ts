import { runInNewContext } from "node:vm"
import test from "tape"

import { isEmpty } from "./is-empty.js"
import { filter } from "../filter/filter.js"
import { filterWith } from "../filter/with/filter-with.js"
import { not } from "../not/not.js"

test("isEmpty - valid input", t => {
  t.equal(isEmpty(""), true, "given [an empty string] should [return true]")
  t.equal(isEmpty([]), true, "given [an empty array] should [return true]")
  t.equal(isEmpty({}), true, "given [an empty object] should [return true]")
  t.equal(isEmpty(new Map()), true, "given [an empty Map] should [return true]")
  t.equal(isEmpty(new Set()), true, "given [an empty Set] should [return true]")
  t.equal(isEmpty(null), true, "given [null] should [return true]")
  t.equal(isEmpty(undefined), true, "given [undefined] should [return true]")

  t.equal(isEmpty("a"), false, "given [a string] should [return false]")
  t.equal(isEmpty([1]), false, "given [an array] should [return false]")
  t.equal(isEmpty({ a: 1 }), false, "given [an object] should [return false]")

  t.equal(
    isEmpty(new Map([["a", 1]])),
    false,
    "given [a Map with an entry] should [return false]"
  )

  t.equal(
    isEmpty(new Set([1])),
    false,
    "given [a Set with an item] should [return false]"
  )

  t.end()
})

test("isEmpty - edge input", t => {
  t.equal(
    isEmpty("  "),
    false,
    "given [a string of spaces] should [return false, it has characters]"
  )

  t.equal(
    isEmpty([undefined]),
    false,
    "given [an array of undefined] should [return false, it has an item]"
  )

  t.equal(
    isEmpty({ a: undefined }),
    false,
    "given [an object with an undefined key] should [return false, it has a key]"
  )

  // runInNewContext returns any. The test names the type of what it builds
  const otherRealmMap = runInNewContext('new Map([["a", 1]])') as ReadonlyMap<
    unknown,
    unknown
  >
  const otherRealmSet = runInNewContext("new Set()") as ReadonlySet<unknown>

  t.equal(
    isEmpty(otherRealmMap),
    false,
    "given [a Map with an entry, from another realm] should [return false]"
  )
  t.equal(
    isEmpty(otherRealmSet),
    true,
    "given [an empty Set from another realm] should [return true]"
  )

  t.end()
})

test("isEmpty - in a predicate", t => {
  t.deepEqual(
    filter(not(isEmpty), [[], [1], [2, 3]]),
    [[1], [2, 3]],
    "given [not(isEmpty) in filter] should [keep the arrays with items]"
  )

  t.deepEqual(
    filterWith({ tags: isEmpty }, [
      { id: 1 },
      { id: 2, tags: [] },
      { id: 3, tags: ["home"] },
    ]),
    [{ id: 1 }, { id: 2, tags: [] }],
    "given [isEmpty on a key that may be missing] should [keep the objects without tags]"
  )

  t.end()
})

test("isEmpty - invalid input", t => {
  t.throws(
    // @ts-expect-error Argument of type '0' is not assignable to parameter of type 'IsEmptyInput'.
    () => isEmpty(0),
    /@asd14\/m\/isEmpty: expected 'input' to be 'String', 'Array', 'Object', 'Map', 'Set', 'Null' or 'Undefined', got 'Number'/,
    "given [a number] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'IsEmptyInput'.
    () => isEmpty(Number.NaN),
    /got 'Number'/,
    "given [NaN] should [throw TypeError, NaN is a number]"
  )

  t.throws(
    // @ts-expect-error Argument of type 'false' is not assignable to parameter of type 'IsEmptyInput'.
    () => isEmpty(false),
    /got 'Boolean'/,
    "given [a boolean] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error Argument of type 'Date' is not assignable to parameter of type 'IsEmptyInput'.
    () => isEmpty(new Date()),
    /got 'Date'/,
    "given [a Date] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error Argument of type 'RegExp' is not assignable to parameter of type 'IsEmptyInput'.
    () => isEmpty(/a/),
    /got 'RegExp'/,
    "given [a RegExp] should [throw TypeError]"
  )

  t.end()
})

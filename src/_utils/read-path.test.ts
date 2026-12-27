import test from "tape"

import { _readPath } from "./read-path.ts"

test("_readPath - valid", t => {
  t.equal(
    _readPath(["author", "name"], { author: { name: "Ada" } }),
    "Ada",
    "given [a path of keys] should [return the nested value]"
  )

  t.equal(
    _readPath(["tags", 1], { tags: ["home", "work"] }),
    "work",
    "given [an index in the path] should [return the item of the array]"
  )

  t.end()
})

test("_readPath - edge", t => {
  const post = { title: "Buy milk", author: null }

  t.equal(
    _readPath([], post),
    post,
    "given [an empty path] should [return the input]"
  )

  t.equal(
    _readPath(["tag", "name"], post),
    undefined,
    "given [a missing key] should [return undefined]"
  )

  t.equal(
    _readPath(["author", "name"], post),
    undefined,
    "given [a path through null] should [return undefined]"
  )

  t.equal(
    _readPath(["title", "length"], post),
    undefined,
    "given [a path through a string] should [return undefined]"
  )

  t.equal(
    _readPath(["toString"], post),
    undefined,
    "given [a key only on the prototype] should [return undefined]"
  )

  t.equal(
    _readPath(["__proto__"], JSON.parse('{ "__proto__": 1 }')),
    1,
    "given [an own __proto__ key] should [return its value]"
  )

  t.end()
})

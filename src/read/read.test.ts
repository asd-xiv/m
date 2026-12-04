import test from "tape"

import { read, get } from "./read.js"

test("read - uncurried", t => {
  t.equal(
    read("name", { name: "alice" }),
    "alice",
    "given [a key and an input] should [return the value, not a step]"
  )

  t.equal(
    read(["a", "b"], { a: { b: "lorem" } }),
    "lorem",
    "given [a deep path and an input] should [return the nested value]"
  )

  t.end()
})

test("read - curried", t => {
  t.equal(
    read("lorem")({ lorem: "ipsum" }),
    "ipsum",
    "given [single key] should [return value]"
  )

  t.equal(
    read(["a", "b"])({ a: { b: "lorem" } }),
    "lorem",
    "given [deep path] should [return nested value]"
  )

  t.equal(
    read([0, "foo"])([{ foo: "bar" }]),
    "bar",
    "given [array with numeric index in path] should [return nested value]"
  )

  t.equal(
    read(["foo"])({ foo: null }),
    null,
    "given [null value at path] should [return null]"
  )

  t.equal(
    // @ts-expect-error -- testing runtime behavior with non-matching key
    read("missing")({ lorem: "ipsum" }),
    undefined,
    "given [non-existing key] should [return undefined]"
  )

  t.equal(
    // @ts-expect-error -- testing runtime behavior with undefined input
    read("missing")(undefined),
    undefined,
    "given [undefined input] should [return undefined]"
  )

  t.equal(
    // @ts-expect-error -- testing runtime behavior with null input
    read("missing")(null),
    undefined,
    "given [null input] should [return undefined]"
  )

  t.equal(
    // @ts-expect-error -- testing runtime behavior with non-object input
    read("missing")(2),
    undefined,
    "given [non-object input] should [return undefined]"
  )

  // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression
  const missingDeep = read(["x", "y"])({ a: { b: "lorem" } })

  t.equal(
    missingDeep,
    undefined,
    "given [non-existing deep path] should [return undefined]"
  )

  t.equal(
    read("constructor")({}),
    undefined,
    "given [a key only on the prototype] should [return undefined]"
  )

  t.equal(
    // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression
    read(["a", "constructor"])({ a: {} }),
    undefined,
    "given [a deep path through a prototype key] should [return undefined]"
  )

  t.equal(
    read(["length"])([1, 2, 3]),
    3,
    "given [length of an array] should [return it, an array owns its length]"
  )

  {
    const path: readonly string[] = ["a", "b"]

    t.equal(
      read(path)({ a: { b: "lorem" } }),
      "lorem",
      "given [a readonly path] should [return nested value]"
    )
  }

  t.equal(
    // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression
    read(["a", "b"])({ a: "text" }),
    undefined,
    "given [a deep path through a string] should [return undefined]"
  )

  t.end()
})

test("read - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- intentionally testing wrong path type
      read(42)
    },
    /expected 'path' to be 'String' or 'Array', got 'Number'/,
    "given [a number as path] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error -- intentionally testing wrong path type
      read(null)
    },
    /expected 'path' to be 'String' or 'Array', got 'Null'/,
    "given [null as path] should [throw TypeError]"
  )

  t.end()
})

test("read - aliases", t => {
  t.equal(get, read, "given [get export] should [be an alias for read]")

  t.end()
})

import test from "tape"

import { toJsonNode } from "../to-json-node.js"

test("toJsonNode - valid", t => {
  t.deepEqual(
    ["a", true, null, undefined, 1.5].map(value => toJsonNode(value)),
    ["a", true, null, undefined, 1.5],
    "given [a string, a boolean, null, undefined and a finite number] should [return each as it is]"
  )

  t.deepEqual(
    [Number.NaN, Infinity, -Infinity].map(value => toJsonNode(value)),
    [null, null, null],
    "given [NaN, Infinity and -Infinity] should [return null for each, as JSON.stringify writes them]"
  )

  t.deepEqual(
    [Symbol("id"), function onDone() {}].map(value => toJsonNode(value)),
    [undefined, undefined],
    "given [a symbol and a function] should [return undefined, so JSON.stringify leaves the key out]"
  )

  t.deepEqual(
    [new Date(0), new Date(Number.NaN), new URL("https://a.b/c")].map(value =>
      toJsonNode(value)
    ),
    ["1970-01-01T00:00:00.000Z", null, "https://a.b/c"],
    "given [a Date, an invalid Date and a URL] should [return what toJSON returns]"
  )

  {
    const input = { id: 1 }
    const list = [1]

    t.deepEqual(
      [toJsonNode(input) === input, toJsonNode(list) === list],
      [true, true],
      "given [a plain object and an array] should [return each itself]"
    )
  }

  t.deepEqual(
    // new Object boxes a primitive, eg. new Object(false) is a Boolean object
    [new Object(Number.NaN), new Object("a"), new Object(false)].map(value =>
      toJsonNode(value)
    ),
    [null, "a", false],
    "given [boxed values] should [return the value inside, through the other rows]"
  )

  {
    class Todo {
      id = 7

      get title(): string {
        return "a"
      }
    }

    t.deepEqual(
      toJsonNode(new Todo()),
      { id: 7 },
      "given [a class instance] should [copy its own enumerable keys]"
    )
  }

  t.deepEqual(
    [1n, new Object(1n)].map(value => toJsonNode(value)),
    ["1", "1"],
    "given [a bigint and a boxed bigint] should [return its digits, where JSON.stringify throws]"
  )

  {
    const cause = new Error("connection reset")
    const error = Object.assign(new Error("insert failed", { cause }), {
      code: "23503",
    })
    const result = toJsonNode<Record<string, unknown>>(error)

    t.deepEqual(
      Object.keys(result),
      ["name", "message", "stack", "code", "cause"],
      "given [an Error] should [return its name, message, stack, other own keys, then its cause]"
    )
    t.deepEqual(
      [
        result["name"],
        result["message"],
        result["code"],
        result["cause"] === cause,
      ],
      ["Error", "insert failed", "23503", true],
      "given [an Error] should [read name and message through the prototype, and leave the cause for the walk]"
    )
  }

  t.deepEqual(
    toJsonNode(new Map([["ana", 1]])),
    { ana: 1 },
    "given [a Map with only string keys] should [return an object]"
  )

  t.deepEqual(
    toJsonNode(
      new Map<unknown, string>([
        [2, "a"],
        ["2", "b"],
      ])
    ),
    [
      [2, "a"],
      ["2", "b"],
    ],
    'given [a Map with a key that is not a string] should [return its [key, value] pairs, so keys 2 and "2" both stay]'
  )

  t.deepEqual(
    toJsonNode(new Set(["a", "b"])),
    ["a", "b"],
    "given [a Set] should [return an array of its values]"
  )

  t.equal(
    toJsonNode(/^c_\d+$/i),
    String.raw`/^c_\d+$/i`,
    "given [a RegExp] should [return its text]"
  )

  t.end()
})

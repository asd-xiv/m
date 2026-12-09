import { runInNewContext } from "node:vm"
import test from "tape"

import { toJsonNode } from "../to-json-node.js"

test("toJsonNode - edge", t => {
  {
    const inner = { id: 1, toJSON: () => "inner" }
    const outer = { toJSON: () => inner }

    t.equal(
      toJsonNode(outer),
      inner,
      "given [toJSON that returns an object with its own toJSON] should [call only the first, as JSON.stringify does]"
    )
  }

  t.deepEqual(
    toJsonNode({ toJSON: () => new Map([["a", 1]]) }),
    { a: 1 },
    "given [toJSON that returns a Map] should [turn the Map into an object]"
  )

  {
    const error = Object.assign(new Error("boom"), {
      toJSON: () => ({ message: "safe" }),
    })

    t.deepEqual(
      toJsonNode(error),
      { message: "safe" },
      "given [an Error with toJSON] should [return what toJSON returns]"
    )
  }

  {
    const onDone = Object.assign(() => undefined, { toJSON: () => "onDone" })

    t.equal(
      toJsonNode(onDone),
      "onDone",
      "given [a function with toJSON] should [call toJSON, as JSON.stringify does]"
    )
  }

  t.deepEqual(
    toJsonNode<Record<string, unknown>>(
      new DOMException("The operation was aborted", "AbortError")
    )["name"],
    "AbortError",
    "given [a DOMException] should [read its name through the prototype]"
  )

  {
    const result = toJsonNode<{ errors: Error[] }>(
      new AggregateError([new Error("a"), new Error("b")], "both failed")
    )

    t.deepEqual(
      result.errors.map(error => error.message),
      ["a", "b"],
      "given [an AggregateError] should [keep its errors, an own key that is not enumerable]"
    )
  }

  t.deepEqual(
    [toJsonNode(new Uint8Array([1, 2])), toJsonNode(Buffer.from([1, 2]))],
    [
      { 0: 1, 1: 2 },
      { type: "Buffer", data: [1, 2] },
    ],
    "given [a typed array and a Buffer] should [copy the keys of one, and call toJSON of the other, as JSON.stringify does]"
  )

  t.deepEqual(
    toJsonNode(new Object(Symbol("id"))),
    {},
    "given [a boxed symbol] should [return an empty object, as JSON.stringify does]"
  )

  // A request body can reach a Map or an Error with a __proto__ key
  {
    const result = toJsonNode<Record<string, unknown>>(
      new Map([["__proto__", { isAdmin: true }]])
    )

    t.deepEqual(
      Object.keys(result),
      ["__proto__"],
      "given [a Map with a __proto__ key] should [return an own key]"
    )
    t.deepEqual(
      result["__proto__"],
      { isAdmin: true },
      "given [a Map with a __proto__ key] should [read back the value]"
    )
    t.equal(
      Object.getPrototypeOf(result),
      Object.prototype,
      "given [a Map with a __proto__ key] should [keep the prototype]"
    )
    t.equal(
      "isAdmin" in {},
      false,
      "given [a Map with a __proto__ key] should [not pollute other objects]"
    )
  }

  {
    const error = new Error("boom")

    Object.defineProperty(error, "__proto__", {
      value: { isAdmin: true },
      enumerable: false,
    })

    const result = toJsonNode<Record<string, unknown>>(error)

    t.deepEqual(
      [Object.hasOwn(result, "__proto__"), Object.getPrototypeOf(result)],
      [true, Object.prototype],
      "given [an Error with an own __proto__ key] should [copy an own key, and keep the prototype]"
    )
  }

  // A value from another realm, eg. a vm context, fails instanceof
  {
    const fromVm = (code: string): unknown => runInNewContext(code)
    const error = toJsonNode<Record<string, unknown>>(
      fromVm('new Error("boom")')
    )

    t.deepEqual(
      [error["name"], error["message"], typeof error["stack"]],
      ["Error", "boom", "string"],
      "given [an Error from another realm] should [return its name, message and stack]"
    )
    t.deepEqual(
      toJsonNode(fromVm('new Map([["a", 1]])')),
      { a: 1 },
      "given [a Map from another realm] should [return an object]"
    )
    t.deepEqual(
      toJsonNode(fromVm("new Set([1])")),
      [1],
      "given [a Set from another realm] should [return an array]"
    )
    t.equal(
      toJsonNode(fromVm("/a/i")),
      "/a/i",
      "given [a RegExp from another realm] should [return its text]"
    )
    t.equal(
      toJsonNode(fromVm("new Number(2)")),
      2,
      "given [a boxed number from another realm] should [return its value]"
    )

    const Tiles = class Map {
      rows = 2
    }

    t.deepEqual(
      toJsonNode(new Tiles()),
      { rows: 2 },
      "given [an instance of a class named Map] should [copy its own keys, as a class name is no built-in type]"
    )
  }

  t.end()
})

import test from "tape"

import { _guardKeys } from "./guard-keys.ts"

test("_guardKeys - valid", t => {
  t.doesNotThrow(() => {
    _guardKeys(["id", "__proto__", ""], { fnName: "pick" })
    _guardKeys([], { fnName: "pick" })
  }, "given [an array of strings, or an empty one] should [not throw]")

  t.end()
})

test("_guardKeys - invalid", t => {
  t.throws(
    () => {
      _guardKeys("id", { fnName: "pick" })
    },
    /^TypeError: @asd14\/m\/pick: expected 'keys' to be 'Array', got 'String'$/,
    "given [a string] should [throw TypeError that names the function]"
  )

  t.throws(
    () => {
      _guardKeys(["id", ["__proto__"]], { fnName: "omit" })
    },
    /^TypeError: @asd14\/m\/omit: expected 'keys\[1\]' to be 'String', got 'Array'$/,
    "given [a key in an array] should [throw TypeError that names the item]"
  )

  t.end()
})

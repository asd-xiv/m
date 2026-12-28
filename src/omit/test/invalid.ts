import test from "tape"

import { omit } from "../omit.ts"

test("omit - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly string[]'
      omit("password")
    },
    /@asd14\/m\/omit: expected 'keys' to be 'Array', got 'String'/,
    "given [a string as keys] should [throw TypeError before it gets the input]"
  )

  // A comparison of ["password"] with "password" fails, so `password` would stay
  t.throws(
    () => {
      // @ts-expect-error Type 'string[]' is not assignable to type 'string'
      omit([["password"]], { id: 1, password: "x1" })
    },
    /@asd14\/m\/omit: expected 'keys\[0\]' to be 'String', got 'Array'/,
    "given [a key that is not a string] should [throw TypeError, not keep the field]"
  )

  // A response can be null where its type says object
  {
    const user = JSON.parse("null") as { id: number; password: string }

    t.throws(
      () => {
        omit(["password"], user)
      },
      /@asd14\/m\/omit: expected 'input' to be 'Object', got 'Null'/,
      "given [null as input] should [throw TypeError]"
    )
  }

  t.throws(
    () => {
      // @ts-expect-error ... type 'Date' is not assignable to ... type 'PlainObject'
      omit([])(new Date())
    },
    /@asd14\/m\/omit: expected 'input' to be 'Object', got 'Date'/,
    "given [a Date as input, curried] should [throw TypeError]"
  )

  t.end()
})

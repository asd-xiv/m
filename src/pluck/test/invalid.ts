import test from "tape"

import { pluck } from "../pluck.ts"

test("pluck - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'string | PluckPath'
      pluck(0)
    },
    /@asd14\/m\/pluck: expected 'key' to be 'String' or 'Array', got 'Number'/,
    "given [a number as key] should [throw TypeError before it gets the input]"
  )

  // A response can lack the array that its type has
  {
    const posts = JSON.parse("null") as { title: string }[]

    t.throws(
      () => {
        pluck("title", posts)
      },
      /@asd14\/m\/pluck: expected 'input' to be 'Array', got 'Null'/,
      "given [null as input] should [throw TypeError]"
    )
  }

  t.throws(
    () => {
      // @ts-expect-error ... type '{ title: string; }' is not assignable to ... type 'readonly ...[]'
      pluck("title")({ title: "Buy milk" })
    },
    /@asd14\/m\/pluck: expected 'input' to be 'Array', got 'Object'/,
    "given [an object as input, curried] should [throw TypeError]"
  )

  t.end()
})

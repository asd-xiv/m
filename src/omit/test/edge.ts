import test from "tape"

import { read } from "../../read/read.ts"
import { omit } from "../omit.ts"

test("omit - edge", t => {
  {
    const user = Object.freeze({ id: 1, password: "x1" })

    omit(["password"], user)

    t.deepEqual(
      user,
      { id: 1, password: "x1" },
      "given [an object] should [leave the object as it is]"
    )
  }

  {
    const post: Record<string, unknown> = {
      "author.name": "Ada",
      "author": { name: "Ada" },
    }

    t.deepEqual(
      omit(["author.name"], post),
      { author: { name: "Ada" } },
      "given [a key with a dot] should [read it as one key, not as a path]"
    )
  }

  t.deepEqual(
    omit(["404"], { 200: "OK", 404: "Not Found" }),
    { 200: "OK" },
    "given [a number key as a string] should [leave it out]"
  )

  t.deepEqual(
    omit(["title"], { title: "Buy milk", tag: undefined }),
    { tag: undefined },
    "given [a key with undefined] should [keep it]"
  )

  {
    const source = Symbol("source")

    t.deepEqual(
      Reflect.ownKeys(omit(["id"], { id: 1, [source]: "api" })),
      [source],
      "given [a symbol key] should [keep it, as update does]"
    )
  }

  {
    const todo = Object.defineProperties(
      { id: 1 },
      {
        cache: { value: "x", enumerable: false },
        [Symbol("cache")]: { value: "x", enumerable: false },
      }
    )

    t.deepEqual(
      Reflect.ownKeys(omit([], todo)),
      ["id"],
      "given [keys that are not enumerable] should [skip them, as a spread does]"
    )
  }

  t.end()
})

test("omit - prototype pollution", t => {
  const body = JSON.parse(
    '{ "id": 1, "constructor": "x", "__proto__": { "isAdmin": true } }'
  ) as Record<string, unknown>

  {
    const result = omit(["id"], body)

    t.deepEqual(
      {
        keys: Object.keys(result),
        value: read("__proto__")(result),
        isPrototypeKept: Object.getPrototypeOf(result) === Object.prototype,
        isAdmin: result["isAdmin"],
        isOtherObjectPolluted: "isAdmin" in {},
      },
      {
        keys: ["constructor", "__proto__"],
        value: { isAdmin: true },
        isPrototypeKept: true,
        isAdmin: undefined,
        isOtherObjectPolluted: false,
      },
      "given [an own __proto__ key] should [keep it as an own key, and not change the prototype]"
    )
  }

  {
    const result = omit(["__proto__", "constructor"], body)

    t.deepEqual(
      {
        keys: Object.keys(result),
        isPrototypeKept: Object.getPrototypeOf(result) === Object.prototype,
      },
      { keys: ["id"], isPrototypeKept: true },
      "given [__proto__ in the keys] should [leave out the own key, and not change the prototype]"
    )
  }

  t.end()
})

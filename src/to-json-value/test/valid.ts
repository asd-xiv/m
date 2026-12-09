import test from "tape"

import { toJsonValue } from "../to-json-value.js"

test("toJsonValue - valid", t => {
  t.deepEqual(
    toJsonValue({ id: 1n, tags: new Set(["a"]), createdAt: new Date(0) }),
    { id: "1", tags: ["a"], createdAt: "1970-01-01T00:00:00.000Z" },
    "given [a bigint, a Set and a Date inside an object] should [turn each into data that JSON.stringify accepts]"
  )

  t.deepEqual(
    toJsonValue(new Map([["user", new Map([["tags", new Set([1n])]])]])),
    { user: { tags: ["1"] } },
    "given [Maps and a Set inside each other] should [turn each, at every depth]"
  )

  {
    const error = new Error("insert failed", {
      cause: new Error("connection reset"),
    })
    const result = toJsonValue<{
      message: string
      cause: { name: string; message: string }
    }>(error)

    t.deepEqual(
      [result.message, result.cause.name, result.cause.message],
      ["insert failed", "Error", "connection reset"],
      "given [an Error with a cause] should [turn the cause into an object too]"
    )
  }

  {
    const team: { name: string; members: unknown[] } = {
      name: "core",
      members: [],
    }

    team.members.push({ name: "ana", team })

    t.deepEqual(
      toJsonValue({ team }),
      {
        team: {
          name: "core",
          members: [{ name: "ana", team: "[Circular: $.team]" }],
        },
      },
      "given [a cycle] should [put a string with the path to the object it points back to]"
    )
  }

  {
    // Values inside an array or an object, that JSON.stringify prints without
    // throwing or dropping data
    const values: unknown[] = [
      [1, undefined, () => 1],
      { a: { b: [Number.NaN] }, c: undefined },
    ]

    t.deepEqual(
      values.map(value => JSON.stringify(toJsonValue(value))),
      values.map(value => JSON.stringify(value)),
      "given [values that JSON.stringify prints] should [print the same text]"
    )
  }

  // A request body can contain a __proto__ key. The Set next to it makes
  // toJsonValue copy the body
  {
    const body = JSON.parse('{"__proto__": {"isAdmin": true}}') as Record<
      string,
      unknown
    >

    body["tags"] = new Set(["a"])

    const result = toJsonValue<Record<string, unknown>>(body)

    t.deepEqual(
      Object.keys(result),
      ["__proto__", "tags"],
      "given [a JSON __proto__ key] should [keep an own key in the copy]"
    )
    t.deepEqual(
      result["__proto__"],
      { isAdmin: true },
      "given [a JSON __proto__ key] should [read back its value]"
    )
    t.equal(
      Object.getPrototypeOf(result),
      Object.prototype,
      "given [a JSON __proto__ key] should [keep the prototype]"
    )
    t.equal(
      "isAdmin" in {},
      false,
      "given [a JSON __proto__ key] should [not pollute other objects]"
    )
  }

  t.end()
})

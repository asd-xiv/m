import test from "tape"

import { isArray, isPlainObject } from "../../../is/is.js"
import { pipe } from "../../../pipe/pipe.js"
import { read } from "../../../read/read.js"
import type { WalkPath } from "../../walk.js"
import { walkIndexed } from "../walk-indexed.js"

const hidePassword = (value: unknown, path: WalkPath): unknown =>
  path.at(-1) === "password" ? "[Hidden]" : value

const capDepth = (value: unknown, path: WalkPath): unknown =>
  path.length === 2 && (isArray(value) || isPlainObject(value)) ? "[…]" : value

test("walkIndexed - valid", t => {
  t.deepEqual(
    walkIndexed(hidePassword, { user: { name: "ana", password: "hunter2" } }),
    { user: { name: "ana", password: "[Hidden]" } },
    "given [a callback of the value and its path] should [call it on each value]"
  )

  {
    let titlePath: WalkPath = []

    walkIndexed(
      (value, path) => {
        if (value === "a") {
          titlePath = path
        }

        return value
      },
      { todos: [{ title: "a" }] }
    )

    t.deepEqual(
      titlePath,
      ["todos", 0, "title"],
      "given [a callback that keeps the path] should [pass a copy the walk does not change later]"
    )
  }

  {
    const team: { name: string; members: unknown[] } = {
      name: "core",
      members: [],
    }

    team.members.push({ name: "ana", password: "hunter2", team })

    t.deepEqual(
      walkIndexed({ enter: hidePassword, cycle: "[Circular]" }, team),
      {
        name: "core",
        members: [{ name: "ana", password: "[Hidden]", team: "[Circular]" }],
      },
      "given [a value as cycle] should [put the value in place of the cycle]"
    )

    t.deepEqual(
      walkIndexed(
        { enter: hidePassword, cycle: [path => path.length, String] },
        { team }
      ),
      {
        team: {
          name: "core",
          members: [{ name: "ana", password: "[Hidden]", team: "1" }],
        },
      },
      "given [a pipe array as cycle] should [pass the path through its steps]"
    )
  }

  // A request body can contain a __proto__ key
  {
    const body = JSON.parse('{"__proto__": {"password": "hunter2"}}') as Record<
      string,
      unknown
    >
    const result = walkIndexed<Record<string, unknown>>(hidePassword, body)

    t.deepEqual(
      Object.keys(result),
      ["__proto__"],
      "given [a JSON __proto__ key] should [keep an own key]"
    )
    t.deepEqual(
      result["__proto__"],
      { password: "[Hidden]" },
      "given [a JSON __proto__ key] should [read back the walked value]"
    )
    t.equal(
      Object.getPrototypeOf(result),
      Object.prototype,
      "given [a JSON __proto__ key] should [keep the prototype]"
    )
    t.equal(
      "password" in {},
      false,
      "given [a JSON __proto__ key] should [not pollute other objects]"
    )
  }

  // Curried
  t.deepEqual(
    walkIndexed(capDepth)({ user: { team: { name: "core" } } }),
    { user: { team: "[…]" } },
    "given [only a callback] should [return a step that walks its input]"
  )

  // In a pipe
  {
    type Log = { user: { team: string } }

    const findTeam = pipe(walkIndexed<Log>(capDepth), read(["user", "team"]))

    t.equal(
      findTeam({ user: { team: { name: "core" } } }),
      "[…]",
      "given [walkIndexed with an output type in a pipe] should [pass the result to the next step]"
    )
  }

  t.end()
})

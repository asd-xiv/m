import test from "tape"

import { isNumber, isString } from "../../is/is.js"
import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"
import { trim } from "../../trim/trim.js"
import { when } from "../../when/when.js"
import { walk } from "../walk.js"

const trimStrings = when(isString, trim)

test("walk - valid", t => {
  t.deepEqual(
    walk(trimStrings, { name: " ana ", tags: [" a ", 7] }),
    { name: "ana", tags: ["a", 7] },
    "given [a step and an object] should [call the step on each value]"
  )

  t.deepEqual(
    walk([trimStrings, when(isNumber, String)], { id: 7, name: " ana " }),
    { id: "7", name: "ana" },
    "given [a pipe array] should [call its steps on each value]"
  )

  t.deepEqual(
    walk({ enter: trimStrings }, [" a ", [" b "]]),
    ["a", ["b"]],
    "given [options with enter] should [call enter on each value]"
  )

  t.equal(
    walk((...params: unknown[]) => params.length, 7),
    1,
    "given [a step that counts its arguments] should [call it with the value alone]"
  )

  {
    const team: { name: string; members: unknown[] } = {
      name: " core ",
      members: [],
    }

    team.members.push({ name: " ana ", team })

    t.deepEqual(
      walk({ enter: trimStrings, cycle: "[Circular]" }, { team }),
      {
        team: { name: "core", members: [{ name: "ana", team: "[Circular]" }] },
      },
      "given [a value as cycle] should [put the value in place of the cycle]"
    )

    t.deepEqual(
      walk(
        { enter: trimStrings, cycle: [path => path.length, String] },
        { team }
      ),
      { team: { name: "core", members: [{ name: "ana", team: "1" }] } },
      "given [a pipe array as cycle] should [pass the path through its steps]"
    )
  }

  // A request body can contain a __proto__ key
  {
    const body = JSON.parse('{"__proto__": {"isAdmin": " yes "}}') as Record<
      string,
      unknown
    >
    const result = walk<Record<string, unknown>>(trimStrings, body)

    t.deepEqual(
      Object.keys(result),
      ["__proto__"],
      "given [a JSON __proto__ key] should [keep an own key]"
    )
    t.deepEqual(
      result["__proto__"],
      { isAdmin: "yes" },
      "given [a JSON __proto__ key] should [read back the walked value]"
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

  // Curried
  t.deepEqual(
    walk(trimStrings)({ name: " ana " }),
    { name: "ana" },
    "given [only a step] should [return a step that walks its input]"
  )

  // In a pipe
  {
    type Todo = { title: string }

    const findTitle = pipe(walk<Todo>(trimStrings), read("title"))

    t.equal(
      findTitle({ title: " a " }),
      "a",
      "given [walk with an output type in a pipe] should [pass the result to the next step]"
    )
  }

  t.end()
})

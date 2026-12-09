import test from "tape"

import { _walk } from "./walk.js"
import { isPlainObject } from "../is/is.js"

const trimString = (value: unknown): unknown =>
  typeof value === "string" ? value.trim() : value

// _walk returns unknown, so the test names the output type. NoInfer, as in
// walk<Output>, stops TypeScript from taking the type from where the result
// goes, eg. `void` inside `t.throws(() => walkWith(…))`
const walkWith = <Output = unknown>(
  enter: (value: unknown) => unknown,
  input: unknown,
  cycle?: unknown
): NoInfer<Output> => _walk(input, { enter, cycle, fnName: "fn" }) as Output

// An object nested `depth` levels deep: { a: { a: … { a: " x " } } }
const nest = (depth: number): Record<string, unknown> => {
  let value: Record<string, unknown> = { a: " x " }

  for (let level = 1; level < depth; level++) {
    value = { a: value }
  }

  return value
}

// The value at the bottom of what nest builds
const findDeepest = (value: unknown): unknown => {
  let current = value

  while (isPlainObject(current)) {
    current = current["a"]
  }

  return current
}

const freezeDeep = <T extends object>(value: T): T => {
  Object.freeze(value)

  for (const child of Object.values(value)) {
    if (typeof child === "object" && child !== null) {
      freezeDeep(child)
    }
  }

  return value
}

test("_walk - valid", t => {
  t.equal(
    walkWith(trimString, " ana "),
    "ana",
    "given [a string as input] should [call enter on it]"
  )

  t.deepEqual(
    walkWith(trimString, { name: " ana ", tags: [" a ", 7, { id: " b " }] }),
    { name: "ana", tags: ["a", 7, { id: "b" }] },
    "given [strings at any depth] should [call enter on each]"
  )

  {
    const seen: unknown[] = []
    const input = { a: [1], b: 2 }

    walkWith(value => {
      seen.push(value)

      return value
    }, input)

    t.deepEqual(
      seen,
      [input, input.a, 1, 2],
      "given [an object] should [call enter on a value before the values inside it]"
    )
  }

  {
    const toObject = (value: unknown): unknown =>
      value instanceof Map ? Object.fromEntries(value) : trimString(value)

    t.deepEqual(
      walkWith(toObject, { user: new Map([["name", " ana "]]) }),
      { user: { name: "ana" } },
      "given [enter that turns a Map into an object] should [enter the object]"
    )
  }

  {
    const parseJson = (value: unknown): unknown =>
      typeof value === "string" && value.startsWith("{")
        ? JSON.parse(value)
        : trimString(value)

    t.deepEqual(
      walkWith(parseJson, { body: '{"user": {"name": " ana "}}' }),
      { body: { user: { name: "ana" } } },
      "given [enter that parses a JSON string into an object] should [enter the object]"
    )
  }

  {
    const seen: unknown[] = []

    class Todo {
      title = " a "
    }

    walkWith(
      value => {
        seen.push(value)

        return value
      },
      { createdAt: new Date(0), todo: new Todo() }
    )

    t.equal(
      seen.length,
      3,
      "given [a Date and a class instance] should [call enter on each, and enter neither]"
    )
  }

  {
    const paths: unknown[] = []

    _walk(
      { tags: ["a"] },
      {
        enter: (value, path) => {
          paths.push([...path])

          return value
        },
        cycle: undefined,
        fnName: "fn",
      }
    )

    t.deepEqual(
      paths,
      [[], ["tags"], ["tags", 0]],
      "given [enter that reads its second argument] should [pass it the path to each value]"
    )
  }

  t.end()
})

test("_walk - edge", t => {
  {
    const input = { name: "ana", tags: ["a", "b"] }

    t.equal(
      walkWith(trimString, input),
      input,
      "given [no value that changes] should [return the input itself]"
    )
  }

  {
    type Input = { todo: { title: string }; user: { name: string } }

    const input: Input = { todo: { title: " a " }, user: { name: "ana" } }
    const result = walkWith<Input>(trimString, input)

    t.notEqual(
      result,
      input,
      "given [a change deep inside] should [copy the input]"
    )
    t.notEqual(
      result.todo,
      input.todo,
      "given [a change deep inside] should [copy each object on the path to it]"
    )
    t.equal(
      result.user,
      input.user,
      "given [a change deep inside] should [share each object off the path]"
    )
  }

  {
    const result = walkWith<unknown[]>(trimString, [, " a "])

    t.deepEqual(
      [0 in result, result[1]],
      [false, "a"],
      "given [an array with a hole] should [keep the hole in the copy]"
    )
  }

  t.deepEqual(
    walkWith(trimString, freezeDeep({ todo: { title: " a " } })),
    { todo: { title: "a" } },
    "given [a frozen input] should [return a copy, not write into the input]"
  )

  {
    const shared = { title: " a " }
    let count = 0
    const result = walkWith(
      value => {
        if (value === shared) count++

        return trimString(value)
      },
      { left: shared, right: shared }
    )

    t.deepEqual(
      [count, result],
      [2, { left: { title: "a" }, right: { title: "a" } }],
      "given [one object under two keys] should [enter it under each key]"
    )
  }

  {
    const id = Symbol("id")
    const input = Object.create(null) as Record<string | symbol, unknown>

    input["title"] = " a "
    input[id] = 7
    Object.defineProperty(input, "secret", { value: "x", enumerable: false })

    const result = walkWith<Record<string | symbol, unknown>>(trimString, input)

    t.deepEqual(
      [Object.getPrototypeOf(result), result[id], "secret" in result],
      [Object.prototype, 7, false],
      "given [an object that changes] should [copy it as a spread does: with Object.prototype, its symbol keys and no key that is not enumerable]"
    )
  }

  // The walk recurses once per level, so the stack sets its limit: 4,600
  // levels on Node 24 before V8 optimizes the walk, 7,300 after. JSON.parse
  // accepts any depth, so a request body can go deeper
  t.equal(
    findDeepest(walkWith(trimString, nest(3000))),
    "x",
    "given [an object nested 3,000 levels deep] should [walk it]"
  )

  t.throws(
    () => walkWith(trimString, nest(100_000)),
    RangeError,
    "given [an object nested 100,000 levels deep] should [throw the engine's RangeError]"
  )

  t.end()
})

test("_walk - cycle", t => {
  {
    const todo: Record<string, unknown> = { id: 1 }

    todo["self"] = todo

    t.deepEqual(
      walkWith(trimString, todo, "[Circular]"),
      { id: 1, self: "[Circular]" },
      "given [a cycle and a value as cycle] should [put the value in place of the cycle]"
    )
  }

  {
    const user: Record<string, unknown> = { name: "ana" }
    const input = { users: [user] }
    const paths: unknown[] = []

    user["team"] = input

    walkWith(trimString, input, (path: unknown) => {
      paths.push(path)

      return "[Circular]"
    })

    t.deepEqual(
      paths,
      [[]],
      "given [a function as cycle] should [pass it the path to the ancestor]"
    )
  }

  {
    const team: { name: string; members: unknown[] } = {
      name: "core",
      members: [],
    }

    team.members.push({ name: "ana", team })

    t.deepEqual(
      _walk(team, {
        enter: (value, path) => (path.at(-1) === "team" ? "[Team]" : value),
        cycle: undefined,
        fnName: "fn",
      }),
      { name: "core", members: [{ name: "ana", team: "[Team]" }] },
      "given [enter that replaces a reference to an ancestor] should [put what enter returns, and not throw]"
    )
  }

  {
    // A step that resolves a JSON reference, eg. { $ref: "#" } to the input
    const input = { name: "core", parent: { $ref: "#" } }
    const resolve = (value: unknown): unknown =>
      isPlainObject(value) && value["$ref"] === "#" ? input : value

    t.deepEqual(
      walkWith(resolve, input, "[Circular]"),
      { name: "core", parent: "[Circular]" },
      "given [enter that returns an ancestor] should [treat it as a cycle]"
    )
  }

  {
    const input = { id: 1 }
    const parent = { child: input }

    t.deepEqual(
      walkWith(
        value => (value === input ? parent : value),
        input,
        "[Circular]"
      ),
      { child: "[Circular]" },
      "given [enter that wraps the value in an object] should [treat the value as an ancestor too]"
    )
  }

  {
    const users = new Map<string, unknown>([["name", "ana"]])
    const toObject = (value: unknown): unknown =>
      value instanceof Map ? Object.fromEntries(value) : value

    users.set("self", users)

    t.deepEqual(
      walkWith(toObject, users, "[Circular]"),
      { name: "ana", self: "[Circular]" },
      "given [a Map that contains itself, turned into an object] should [treat the Map as an ancestor]"
    )
  }

  t.end()
})

test("_walk - invalid", t => {
  {
    const todo: { id: number; tags: unknown[] } = { id: 1, tags: [] }

    todo.tags.push({ todo })

    t.throws(
      () => walkWith(trimString, todo),
      /^TypeError: @asd14\/m\/fn: expected 'input\.tags\[0]\.todo' to be 'Acyclic', got 'Cycle' to 'input'$/,
      "given [a cycle and no cycle option] should [throw, and name the path and its ancestor]"
    )
  }

  t.end()
})

test("_walk - prototype pollution", t => {
  {
    const body: unknown = JSON.parse('{"__proto__": {"isAdmin": " yes "}}')
    const result = walkWith<Record<string, unknown>>(trimString, body)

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

  t.end()
})

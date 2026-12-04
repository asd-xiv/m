import { expect, test, describe } from "tstyche"

import { read, get } from "./read.js"

type User = { name: string; age: number }
type Nested = { a: { b: { c: string } } }
type Config = { port?: number; host: string }

describe("read", () => {
  test("read - valid input (uncurried)", () => {
    const user: User = { name: "alice", age: 30 }
    const nested: Nested = { a: { b: { c: "deep" } } }

    expect(read("name", user)).type.toBe<string>()

    expect(read(["a", "b", "c"], nested)).type.toBe<string>()

    expect(
      read(
        [0, 1],
        [
          [1, 2],
          [3, 4],
        ]
      )
    ).type.toBe<number | undefined>()
  })

  test("read - valid input (curried)", () => {
    const user: User = { name: "alice", age: 30 }
    const nested: Nested = { a: { b: { c: "deep" } } }

    // Single key
    expect(read("name")(user)).type.toBe<string>()

    // Deep path
    expect(read(["a", "b", "c"])(nested)).type.toBe<string>()

    // Array index
    expect(
      read([0, 1])([
        [1, 2],
        [3, 4],
      ])
    ).type.toBe<number | undefined>()
  })

  test("read - optional key", () => {
    const config: Config = { host: "localhost" }

    expect(read("port")(config)).type.toBe<number | undefined>()

    expect(read("port", config)).type.toBe<number | undefined>()
  })

  test("read - readonly path", () => {
    const user: User = { name: "alice", age: 30 }
    const path = ["name"] as const

    expect(read(path)(user)).type.toBe<string>()
  })

  test("read - invalid input", () => {
    const user: User = { name: "alice", age: 30 }

    // A key the input does not have
    // @ts-expect-error ... has no properties in common with type ...
    read("email")(user)

    // The removed default
    // @ts-expect-error Expected 1-2 arguments, but got 3.
    read("name", "unknown", user)

    // Invalid path types
    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type ...
    read(42)

    // @ts-expect-error Argument of type 'null' is not assignable to parameter of type ...
    read(null)
  })

  test("read - aliases", () => {
    const user: User = { name: "alice", age: 30 }

    expect(get("name")(user)).type.toBe<string>()
  })
})

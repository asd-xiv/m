import { describe, expect, test } from "tstyche"

import type { ListedKey } from "./_listed-key.ts"

type User = { id: number; name: string; password: string }

// eslint-disable-next-line no-restricted-syntax -- an app, or a library it uses, can have an enum
declare enum Field {
  Name = "name",
  Password = "password",
}

type Column = string & { __brand: "Column" }

describe("ListedKey", () => {
  test("ListedKey - plain keys", () => {
    expect<ListedKey<User, ["id", "name"]>>().type.toBe<"id" | "name">()
    expect<ListedKey<User, ("id" | "name")[]>>().type.toBe<"id" | "name">()
    expect<ListedKey<User, []>>().type.toBe<never>()

    // A key that T lacks
    expect<ListedKey<User, ["id", "age"]>>().type.toBe<"id">()

    // The list contains strings, as `Object.keys` returns them
    expect<ListedKey<{ 1: string; 2: string }, ["1"]>>().type.toBe<1>()

    // A list contains no symbol
    expect<
      ListedKey<{ id: number; [Symbol.iterator]: string }, string[]>
    >().type.toBe<"id">()
  })

  test("ListedKey - item wider than a key", () => {
    expect<ListedKey<User, string[]>>().type.toBe<keyof User>()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- what `JSON.parse` returns
    expect<ListedKey<User, any[]>>().type.toBe<keyof User>()
    expect<ListedKey<User, Column[]>>().type.toBe<keyof User>()
    expect<ListedKey<User, `pass${string}`[]>>().type.toBe<"password">()
  })

  test("ListedKey - item narrower than a key", () => {
    expect<ListedKey<User, [Field.Password]>>().type.toBe<"password">()
    expect<ListedKey<User, Field[]>>().type.toBe<"name" | "password">()

    // With a brand too
    expect<
      ListedKey<User, ("password" & { __brand: "Secret" })[]>
    >().type.toBe<"password">()
    expect<
      ListedKey<User, (Field.Password & { __brand: "Secret" })[]>
    >().type.toBe<"password">()
  })

  test("ListedKey - key of a Record", () => {
    expect<ListedKey<Record<string, User>, ["7"]>>().type.toBe<never>()

    // Only the declared key
    expect<
      ListedKey<{ id: number; [key: string]: unknown }, ["id", "7"]>
    >().type.toBe<"id">()
  })
})

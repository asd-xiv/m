import { describe, expect, test } from "tstyche"

import type {
  DeepPartial,
  DeepValue,
  DeepValues,
  Merge,
  PlainObject,
} from "./object.ts"

describe("PlainObject", () => {
  test("PlainObject - valid input", () => {
    expect<PlainObject>().type.toBeAssignableFrom<{ name: string }>()
    expect<PlainObject>().type.toBeAssignableFrom<{
      id: number
      nested: { a: 1 }
    }>()
    expect<PlainObject>().type.toBeAssignableFrom<Record<string, number>>()
  })
})

describe("Merge", () => {
  test("Merge - valid input", () => {
    expect<Merge<{ a: string; b: number }, { b: string }>>().type.toBe<{
      a: string
      b: string
    }>()

    expect<Merge<{ a: string }, { b: number }>>().type.toBe<{
      a: string
      b: number
    }>()

    expect<
      Merge<{ a: string; b: number; c: boolean }, { a: number }>
    >().type.toBe<{
      b: number
      c: boolean
      a: number
    }>()
  })
})

describe("DeepPartial", () => {
  test("DeepPartial - valid input", () => {
    expect<DeepPartial<{ a: string; b: number }>>().type.toBe<{
      a?: string
      b?: number
    }>()

    expect<DeepPartial<{ a: { b: { c: string } } }>>().type.toBe<{
      a?: { b?: { c?: string } }
    }>()
  })
})

describe("DeepValue", () => {
  test("DeepValue - single key", () => {
    expect<
      DeepValue<{ name: string; age: number }, ["name"]>
    >().type.toBe<string>()
    expect<
      DeepValue<{ name: string; age: number }, ["age"]>
    >().type.toBe<number>()
  })

  test("DeepValue - deep path", () => {
    type Nested = { a: { b: { c: string } } }

    expect<DeepValue<Nested, ["a"]>>().type.toBe<{ b: { c: string } }>()
    expect<DeepValue<Nested, ["a", "b"]>>().type.toBe<{ c: string }>()
    expect<DeepValue<Nested, ["a", "b", "c"]>>().type.toBe<string>()
  })

  test("DeepValue - array index", () => {
    expect<DeepValue<number[], [number]>>().type.toBe<number | undefined>()
    expect<DeepValue<number[], [0]>>().type.toBe<number | undefined>()
    expect<DeepValue<number[][], [number]>>().type.toBe<number[] | undefined>()
    expect<DeepValue<number[][], [number, number]>>().type.toBe<
      number | undefined
    >()
    expect<DeepValue<{ name: string }[], [number, "name"]>>().type.toBe<
      string | undefined
    >()
    expect<DeepValue<number[], ["length"]>>().type.toBe<number>()
  })

  test("DeepValue - tuple index", () => {
    expect<DeepValue<[number, string], [1]>>().type.toBe<string>()
  })

  test("DeepValue - optional key", () => {
    type Settings = { db?: { port: number } }

    expect<DeepValue<Settings, ["db"]>>().type.toBe<
      { port: number } | undefined
    >()
    expect<DeepValue<Settings, ["db", "port"]>>().type.toBe<
      number | undefined
    >()
  })

  test("DeepValue - key of a Record", () => {
    type Scores = Record<string, { points: number }>

    expect<DeepValue<Scores, ["ada"]>>().type.toBe<
      { points: number } | undefined
    >()
    expect<DeepValue<Scores, ["ada", "points"]>>().type.toBe<
      number | undefined
    >()
    expect<DeepValue<Scores, [number, "points"]>>().type.toBe<
      number | undefined
    >()
    expect<
      DeepValue<Record<"ada" | "lin", number>, ["ada"]>
    >().type.toBe<number>()
    expect<
      DeepValue<Record<`data-${string}`, number>, ["data-id"]>
    >().type.toBe<number | undefined>()
  })

  test("DeepValue - declared key next to an index signature", () => {
    type Totals = { [key: string]: number; all: number }

    expect<DeepValue<Totals, ["all"]>>().type.toBe<number>()
    expect<DeepValue<Totals, ["open"]>>().type.toBe<number | undefined>()
  })

  test("DeepValue - number key, as a number or as text", () => {
    expect<DeepValue<{ "8": string }, [8]>>().type.toBe<string>()
    expect<DeepValue<{ 8: string }, ["8"]>>().type.toBe<string>()
    expect<DeepValue<Record<number, string>, [8]>>().type.toBe<
      string | undefined
    >()
    expect<DeepValue<Record<number, string>, ["8"]>>().type.toBe<
      string | undefined
    >()
    expect<DeepValue<string[], ["0"]>>().type.toBe<string | undefined>()
  })

  test("DeepValue - path that is not a literal", () => {
    expect<DeepValue<{ a: string }, [string]>>().type.toBe<unknown>()
    expect<DeepValue<{ a: string }, [number]>>().type.toBe<unknown>()
    expect<DeepValue<{ a: string }, readonly string[]>>().type.toBe<unknown>()
  })

  test("DeepValue - unknown input", () => {
    expect<DeepValue<unknown, ["a"]>>().type.toBe<unknown>()
  })

  test("DeepValue - key of a primitive", () => {
    expect<
      DeepValue<{ title: string }, ["title", "length"]>
    >().type.toBe<undefined>()
  })

  test("DeepValue - missing key", () => {
    expect<DeepValue<{ a: string }, ["b"]>>().type.toBe<undefined>()
    expect<DeepValue<{ a: string }, ["a", "x"]>>().type.toBe<undefined>()
  })

  test("DeepValue - empty path", () => {
    expect<DeepValue<{ a: string }, []>>().type.toBe<{ a: string }>()
  })
})

describe("DeepValues", () => {
  test("DeepValues - objects", () => {
    expect<DeepValues<{ a: number; b: string }>>().type.toBe<number | string>()
    expect<DeepValues<{ a: number; b: { c: boolean } }>>().type.toBe<
      number | boolean
    >()
    expect<DeepValues<{ a: Date }>>().type.toBe<Date>()
  })

  test("DeepValues - arrays", () => {
    // An array is not a leaf: its items are, at any depth
    expect<DeepValues<{ tags: string[] }>>().type.toBe<string>()
    expect<DeepValues<{ cells: number[][] }>>().type.toBe<number>()
    expect<DeepValues<{ users: { name: string }[] }>>().type.toBe<string>()
    expect<DeepValues<{ empty: never[] }>>().type.toBe<never>()
  })

  test("DeepValues - recursive types", () => {
    // A tree refers to itself through an array, a peer through an object
    type Tree = { name: string; children: Tree[] }
    type Peer = { id: number; peer?: Peer }

    expect<DeepValues<Tree>>().type.toBe<string>()
    expect<DeepValues<Peer>>().type.toBe<number | undefined>()
  })
})

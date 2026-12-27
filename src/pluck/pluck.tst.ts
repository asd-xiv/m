import { describe, expect, test } from "tstyche"

import { pluck } from "./pluck.ts"

import { filterWith } from "../filter/with/filter-with.ts"
import { map } from "../map/map.ts"
import { pipe } from "../pipe/pipe.ts"

type Post = {
  id: number
  title: string
  author: { name: string }
  tag?: string
}

type FindTitles = (posts: Post[]) => string[]

const POSTS: Post[] = [
  { id: 1, title: "Buy milk", author: { name: "Ada" }, tag: "home" },
  { id: 2, title: "Release v1", author: { name: "Bob" } },
]

describe("pluck", () => {
  test("pluck - uncurried", () => {
    expect(pluck("title", POSTS)).type.toBe<string[]>()

    expect(pluck(["author", "name"], POSTS)).type.toBe<string[]>()

    // An optional key
    expect(pluck("tag", POSTS)).type.toBe<(string | undefined)[]>()
  })

  test("pluck - curried", () => {
    expect(pluck("title")(POSTS)).type.toBe<string[]>()

    expect(pluck(["author", "name"])(POSTS)).type.toBe<string[]>()

    expect(pluck("tag")(POSTS)).type.toBe<(string | undefined)[]>()

    // The input of `map` gives the step its type
    expect(map(pluck("title"), [POSTS])).type.toBe<string[][]>()
  })

  test("pluck - in a pipe with a declared type", () => {
    const findTitles: FindTitles = pipe(pluck("title"))
    const findHomeTitles: FindTitles = pipe(
      filterWith({ tag: "home" }),
      pluck("title")
    )

    findTitles(POSTS)
    findHomeTitles(POSTS)

    // @ts-expect-error Type 'number' is not assignable to type 'string'.
    const findIds: FindTitles = pipe(pluck("id"))

    findIds(POSTS)
  })

  test("pluck - key of a Record", () => {
    const groups: Record<string, Post>[] = []
    const groupsByNumber: Record<number, Post>[] = []

    expect(pluck("8", groups)).type.toBe<(Post | undefined)[]>()
    expect(pluck("8")(groups)).type.toBe<(Post | undefined)[]>()

    expect(pluck("8", groupsByNumber)).type.toBe<(Post | undefined)[]>()
    expect(pluck("8")(groupsByNumber)).type.toBe<(Post | undefined)[]>()
  })

  test("pluck - item of a tuple", () => {
    const entries: [string, number][] = [["Ada", 1]]

    expect(pluck([1], entries)).type.toBe<number[]>()
    expect(pluck([1])(entries)).type.toBe<number[]>()
  })

  test("pluck - key that is not one literal", () => {
    const key: string = "title"

    expect(pluck(key, POSTS)).type.toBe<unknown[]>()
    expect(pluck(key)(POSTS)).type.toBe<unknown[]>()

    const pluckColumn = (column: "id" | "title") => {
      expect(pluck(column, POSTS)).type.toBe<(number | string)[]>()
      expect(pluck(column)(POSTS)).type.toBe<(number | string)[]>()
    }

    pluckColumn("id")
  })

  test("pluck - items of an unknown type", () => {
    const items: unknown[] = []

    expect(pluck("title", items)).type.toBe<unknown[]>()
    expect(pluck("title")(items)).type.toBe<unknown[]>()

    // `JSON.parse` returns `any`
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- the test is about an `any` input
    expect(pluck("title", JSON.parse("[]"))).type.toBe<unknown[]>()
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- the test is about an `any` input
    expect(pluck("title")(JSON.parse("[]"))).type.toBe<unknown[]>()
  })

  test("pluck - items that can be null", () => {
    const maybePosts: (Post | null)[] = [...POSTS, null]

    expect(pluck(["title"], maybePosts)).type.toBe<(string | undefined)[]>()
    expect(pluck(["title"])(maybePosts)).type.toBe<(string | undefined)[]>()

    // A single key must be a key of every item
    // @ts-expect-error ... '"title"' is not assignable to parameter of type 'never'.
    pluck("title", maybePosts)

    // @ts-expect-error ... 'null' is not assignable to ...
    pluck("title")(maybePosts)
  })

  test("pluck - inside a generic function", () => {
    const findIds = <T extends { id: number }>(items: readonly T[]) => {
      expect(pluck("id", items)).type.toBeAssignableTo<number[]>()
      expect(pluck("id")(items)).type.toBeAssignableTo<number[]>()

      // `any[]` and `never[]` are assignable to `number[]` too
      expect(pluck("id", items)).type.not.toBeAssignableTo<string[]>()
      expect(pluck("id")(items)).type.not.toBeAssignableTo<string[]>()

      return items
    }

    findIds(POSTS)
  })

  test("pluck - type arguments", () => {
    expect(pluck<Post, "id">("id", POSTS)).type.toBe<number[]>()

    // @ts-expect-error ... '"title"' is not assignable to parameter of type '"id"'.
    pluck<Post, "id">("title", POSTS)
  })

  test("pluck - mistyped key", () => {
    // @ts-expect-error ... '"titel"' is not assignable to parameter of type ... "title"...
    pluck("titel", POSTS)

    // @ts-expect-error ... 'titel' is missing in type 'Post' ...
    pluck("titel")(POSTS)

    // @ts-expect-error ... 'titel' is missing in type 'Post' ...
    const findTitles: FindTitles = pipe(filterWith({ id: 1 }), pluck("titel"))

    findTitles(POSTS)
  })

  test("pluck - mistyped path", () => {
    // No error, as with `read`. The values are typed `undefined`
    expect(pluck(["author", "nme"], POSTS)).type.toBe<undefined[]>()
    expect(pluck(["author", "nme"])(POSTS)).type.toBe<undefined[]>()
  })

  test("pluck - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'string | PluckPath'.
    pluck(0)

    // A number is a key only in a path
    // @ts-expect-error ... type 'number' is not assignable to ... type 'string | PluckPath'.
    pluck(0, [["Ada", 1]])

    // The error blames the input, not the path
    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'readonly unknown[]'.
    pluck(["author", "name"], "text")
  })
})

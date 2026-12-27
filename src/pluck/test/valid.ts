import test from "tape"

import { filterWith } from "../../filter/with/filter-with.ts"
import { pipe } from "../../pipe/pipe.ts"
import { pluck } from "../pluck.ts"

type Post = {
  id: number
  title: string
  author: { name: string }
  tag?: string
}

const POSTS: Post[] = [
  { id: 1, title: "Buy milk", author: { name: "Ada" }, tag: "home" },
  { id: 2, title: "Release v1", author: { name: "Bob" } },
]

test("pluck - valid", t => {
  t.deepEqual(
    pluck("title", POSTS),
    ["Buy milk", "Release v1"],
    "given [a key] should [return the value of each object]"
  )

  t.deepEqual(
    pluck(["author", "name"], POSTS),
    ["Ada", "Bob"],
    "given [a list of keys] should [read it as one path of each object]"
  )

  t.deepEqual(
    pluck("tag", POSTS),
    ["home", undefined],
    "given [a key that one object lacks] should [return undefined in its place]"
  )

  t.deepEqual(
    pluck("title", []),
    [],
    "given [an empty array] should [return an empty array]"
  )

  // Curried
  t.deepEqual(
    pluck("title")(POSTS),
    ["Buy milk", "Release v1"],
    "given [a key, curried] should [return the value of each object]"
  )

  t.deepEqual(
    pluck(["author", "name"])(POSTS),
    ["Ada", "Bob"],
    "given [a list of keys, curried] should [read it as one path of each object]"
  )

  // In a pipe
  {
    type FindTitles = (posts: Post[]) => string[]

    const findTitles: FindTitles = pipe(pluck("title"))

    t.deepEqual(
      findTitles(POSTS),
      ["Buy milk", "Release v1"],
      "given [a pipe of one step] should [return the value of each object]"
    )

    const findHomeTitles: FindTitles = pipe(
      filterWith({ tag: "home" }),
      pluck("title")
    )

    t.deepEqual(
      findHomeTitles(POSTS),
      ["Buy milk"],
      "given [a step after filterWith] should [read the key of the objects that match]"
    )
  }

  t.end()
})

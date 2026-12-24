import { expect, test, describe } from "tstyche"

import { merge } from "./merge.ts"
import type { PlainObject } from "../../types/object.ts"
import { map } from "../map/map.ts"
import { pipe } from "../pipe/pipe.ts"
import { read } from "../read/read.ts"

describe("merge", () => {
  test("merge - uncurried", () => {
    expect(merge({ a: 1 }, { b: "two" })).type.toBe<{
      a: number
      b: string
    }>()

    expect(merge({ a: 1 }, { a: "x", b: 2 }, { c: true })).type.toBe<{
      a: string
      b: number
      c: boolean
    }>()
  })

  test("merge - array", () => {
    const objects: readonly { a?: number; b?: number }[] = [{ a: 1 }, { b: 2 }]

    expect(merge(objects)).type.toBe<PlainObject>()
  })

  test("merge - curried", () => {
    const withDefaults = merge({ a: 1, b: 2 })

    expect(withDefaults({ b: 99, c: "new" })).type.toBe<{
      a: number
      b: number
      c: string
    }>()
  })

  test("merge - invalid input", () => {
    // @ts-expect-error Argument of type '[number, { a: number; }]' is not assignable to parameter of type 'MergeParams'.
    merge(42, { a: 1 })
  })

  test("merge - as a bare value", () => {
    type Config = { host?: string; port?: number }
    type Settings = { layers: Config[] }
    type FindConfig = (settings: Settings) => PlainObject

    expect(map(merge, [[{ a: 1 }, { b: 2 }]])).type.toBe<PlainObject[]>()

    // The declared type gives the pipe its input, and the bare merge its items
    const findConfig: FindConfig = pipe(read("layers"), merge)

    expect(findConfig).type.toBe<FindConfig>()
  })
})

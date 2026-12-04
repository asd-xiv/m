import { expect, test, describe } from "tstyche"

import { flatten } from "./flatten.js"
import type { PlainObject } from "../../types/object.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { read } from "../read/read.js"

describe("flatten", () => {
  test("flatten - uncurried", () => {
    expect(flatten([1, [2, [3]]])).type.toBe<number[]>()
    expect(flatten([[{ id: 1 }], [{ id: 2 }]])).type.toBe<{ id: number }[]>()
    expect(flatten({ a: { b: 1 } })).type.toBe<PlainObject>()

    expect(flatten([1, [2, [3]]] as const)).type.toBe<(1 | 2 | 3)[]>()

    expect(flatten(1, [1, [2, [3]]])).type.toBe<(number | number[])[]>()
    expect(flatten(2, [1, [2, [3]]])).type.toBe<number[]>()
    expect(flatten(0, [1, [2]])).type.toBe<(number | number[])[]>()

    // a level that is not a literal is unknown at the type level
    {
      const flattenTo = (level: number) => flatten(level, [1, [2]])

      expect(flattenTo(1)).type.toBe<unknown[]>()
    }

    {
      const items: readonly number[][] = [[1], [2]]

      expect(flatten(items)).type.toBe<number[]>()
    }

    expect(flatten("__", { a: { b: 1 } })).type.toBe<PlainObject>()

    // one argument is always the input, even with an option key
    expect(flatten({ level: 1 })).type.toBe<PlainObject>()
  })

  test("flatten - curried", () => {
    expect(flatten(1)([1, [2, [3]]])).type.toBe<(number | number[])[]>()
    expect(flatten("__")({ a: { b: 1 } })).type.toBe<PlainObject>()
  })

  test("flatten - invalid input", () => {
    // @ts-expect-error Argument of type '[1, { a: number; }]' is not assignable to parameter of type 'FlattenParams'.
    flatten(1, { a: 1 })
    // @ts-expect-error Argument of type '["/", (number | number[])[]]' is not assignable to parameter of type 'FlattenParams'.
    flatten("/", [1, [2]])
    {
      const user = { a: 1 }

      // A level flattens an array. To flatten an object, pass a separator,
      // eg. flatten("/")(user).
      //
      //TS 6: Argument of type '{ a: number; }' is not assignable to
      //      parameter of type 'readonly unknown[]'
      //TS 7: Type '{ a: number; }' is missing the following properties
      //      from type 'readonly unknown[]': length, concat, join, slice,
      //      and 26 more

      // @ts-expect-error ... '{ a: number; }' ... 'readonly unknown[]'
      flatten(1)(user)
    }
    // @ts-expect-error Argument of type '[{ level: number; }, (number | number[])[]]' is not assignable to parameter of type 'FlattenParams'.
    flatten({ level: 1 }, [1, [2]])
  })

  test("flatten - as a bare value", () => {
    type Todo = { tags: string[][] }
    type FindTags = (todo: Todo) => string[]

    expect(map(flatten, [[["a"]], [["b"]]])).type.toBe<string[][]>()

    // The declared type gives the pipe its input, and the bare flatten its item
    const findTags: FindTags = pipe(read("tags"), flatten)

    expect(findTags).type.toBe<FindTags>()
  })
})

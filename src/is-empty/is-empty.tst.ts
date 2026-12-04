import { describe, expect, test } from "tstyche"

import { isEmpty } from "./is-empty.js"
import { filter } from "../filter/filter.js"
import { filterWith } from "../filter/with/filter-with.js"
import { not } from "../not/not.js"

describe("isEmpty", () => {
  test("isEmpty - valid input", () => {
    expect(isEmpty("")).type.toBe<boolean>()
    expect(isEmpty([1])).type.toBe<boolean>()
    expect(isEmpty({ id: 1 })).type.toBe<boolean>()
    expect(isEmpty(new Map([["a", 1]]))).type.toBe<boolean>()
    expect(isEmpty(new Set([1]))).type.toBe<boolean>()
    expect(isEmpty(undefined)).type.toBe<boolean>()

    const lists = [[], [1], [2, 3]]

    expect(filter(isEmpty, lists)).type.toBe<number[][]>()
    expect(filter(not(isEmpty), lists)).type.toBe<number[][]>()
  })

  test("isEmpty - in a matcher", () => {
    type Todo = { id: number; title: string; tags?: string[] }

    const todos: Todo[] = [{ id: 1, title: "" }]

    // A key that may be missing
    expect(filterWith({ tags: isEmpty }, todos)).type.toBe<Todo[]>()
    expect(filterWith({ title: not(isEmpty) }, todos)).type.toBe<Todo[]>()
  })

  test("isEmpty - invalid input", () => {
    // @ts-expect-error Argument of type '0' is not assignable to parameter of type 'IsEmptyInput'.
    isEmpty(0)

    type Player = { id: number; score: number }

    const players: Player[] = [{ id: 1, score: 0 }]

    // A number is no container: test it with isNothing
    // @ts-expect-error Type 'IsEmptyFn' is not assignable to type 'KeyMatcher<number> | undefined'.
    filterWith({ score: isEmpty }, players)
  })
})

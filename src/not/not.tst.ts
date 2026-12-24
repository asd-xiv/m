import { describe, expect, test } from "tstyche"

import { not } from "./not.ts"
import { count } from "../count/count.ts"
import { filter } from "../filter/filter.ts"
import { filterWith } from "../filter/with/filter-with.ts"
import { isSomething } from "../is/is.ts"
import { isEqual } from "../is-equal/is-equal.ts"
import { isMatch } from "../is-match/is-match.ts"
import { map } from "../map/map.ts"
import { read } from "../read/read.ts"

describe("not", () => {
  test("not - a boolean", () => {
    expect(not(true)).type.toBe<boolean>()

    // A bare `not` takes a boolean
    expect(map(not, [true, false])).type.toBe<boolean[]>()
  })

  test("not - a predicate", () => {
    type Todo = { id: number; status: "done" | "open"; tags: string[] }

    const todos: Todo[] = [{ id: 1, status: "done", tags: [] }]

    expect(filterWith({ status: not(isEqual("done")) }, todos)).type.toBe<
      Todo[]
    >()

    // The last step of a pipe array
    expect(filterWith({ status: [isEqual("done"), not] }, todos)).type.toBe<
      Todo[]
    >()

    // A pipe array
    expect(filter(not([read("tags"), count, isEqual(0)]), todos)).type.toBe<
      Todo[]
    >()
  })

  test("not - a type guard", () => {
    // The opposite of a type guard narrows the other way
    expect(filter(not(isSomething), [1, null, undefined])).type.toBe<
      (null | undefined)[]
    >()

    type Todo = { id: number; deletedAt: number | null }

    const todos: Todo[] = [{ id: 1, deletedAt: null }]

    expect(filter(isMatch({ deletedAt: not(isSomething) }), todos)).type.toBe<
      { id: number; deletedAt: null }[]
    >()
  })

  test("not - invalid input", () => {
    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'boolean'.
    not(1)
  })
})

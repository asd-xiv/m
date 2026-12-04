import { expect, test, describe } from "tstyche"

import { isEqual } from "./is-equal.js"
import { filterWith } from "../filter/with/filter-with.js"
import { not } from "../not/not.js"

describe("isEqual", () => {
  test("isEqual - uncurried", () => {
    expect(isEqual(1, 2)).type.toBe<boolean>()
  })

  test("isEqual - curried", () => {
    {
      const isEqualTo1 = isEqual(1)

      // With no type to take, the predicate takes any value
      expect(isEqualTo1).type.toBe<(b: unknown) => boolean>()
      expect(isEqualTo1(2)).type.toBe<boolean>()
    }

    {
      const isEqualToFoo = isEqual("foo")

      expect(isEqualToFoo).type.toBe<(b: unknown) => boolean>()
      expect(isEqualToFoo("bar")).type.toBe<boolean>()
    }
  })

  test("isEqual - in a matcher", () => {
    type Todo = { id: number; ownerId?: number }

    const todos: Todo[] = [{ id: 1 }, { id: 2, ownerId: 7 }]

    // An optional key
    expect(filterWith({ ownerId: isEqual(7) }, todos)).type.toBe<Todo[]>()
    expect(filterWith({ ownerId: not(isEqual(7)) }, todos)).type.toBe<Todo[]>()
    expect(filterWith({ ownerId: [isEqual(7), not] }, todos)).type.toBe<
      Todo[]
    >()
  })

  test("isEqual - invalid input", () => {
    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'number'
    isEqual(1, "2")

    type Status = "done" | "open"
    type IsDone = (status: Status) => boolean

    // A declared type checks the value
    // @ts-expect-error Argument of type '"dnoe"' is not assignable to parameter of type 'Status'.
    const isDone: IsDone = isEqual("dnoe")

    expect(isDone).type.toBe<IsDone>()
  })
})

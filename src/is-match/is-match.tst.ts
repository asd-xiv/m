import { expect, test, describe } from "tstyche"

import { isMatch } from "./is-match.js"
import { filter } from "../filter/filter.js"
import { isSomething } from "../is/is.js"
import { isEqual } from "../is-equal/is-equal.js"
import { map } from "../map/map.js"
import { not } from "../not/not.js"
import { pipe } from "../pipe/pipe.js"
import { read } from "../read/read.js"

describe("isMatch", () => {
  test("isMatch - uncurried", () => {
    const input = { id: 1, name: "John" }

    expect(
      isMatch(
        {
          id: field => {
            expect(field).type.toBe<number>()

            return isSomething(field)
          },
        },
        input
      )
    ).type.toBe<boolean>()

    expect(
      isMatch(
        {
          id: 1,
          name: "John",
        },
        input
      )
    ).type.toBe<boolean>()

    expect(
      isMatch(
        {
          name: [
            (item: string) => item.toUpperCase(),
            (item: string) => item === "JOHN",
          ],
        },
        input
      )
    ).type.toBe<boolean>()
  })

  test("isMatch - curried", () => {
    expect(
      isMatch({
        id: isSomething,
      })({ id: 1, name: "John" })
    ).type.toBe<boolean>()

    expect(
      isMatch({
        id: 1,
        name: "John",
      })({ id: 1, name: "John", extra: true })
    ).type.toBe<boolean>()

    expect(
      isMatch({
        name: "John",
        parentId: not(isEqual(null)),
      })({ id: 2, parentId: null, name: "John" })
    ).type.toBe<boolean>()
  })

  test("isMatch - as a type guard", () => {
    type DoneTask = { id: number; status: "done"; at: number }
    type OpenTask = { id: number; status: "open"; at?: number }
    type Task = DoneTask | OpenTask

    const tasks: Task[] = [
      { id: 1, status: "done", at: 1 },
      { id: 2, status: "open" },
    ]

    // A value keeps the members it can equal
    expect(filter(isMatch({ status: "done" }), tasks)).type.toBe<DoneTask[]>()

    // `not` of a predicate that is no type guard narrows nothing
    expect(filter(isMatch({ status: not(isEqual("done")) }), tasks)).type.toBe<
      Task[]
    >()

    // A key one member has
    expect(filter(isMatch({ at: isSomething }), tasks)).type.toBe<
      (DoneTask | { id: number; status: "open"; at: number })[]
    >()

    {
      // A matcher key that may be missing narrows nothing
      const match: { status?: "done" } = {}

      expect(filter(isMatch(match), tasks)).type.toBe<Task[]>()
    }

    // A pipe narrows nothing
    expect(
      filter(isMatch({ status: [isSomething, isSomething] }), tasks)
    ).type.toBe<Task[]>()

    // A lambda that compares a key is a type guard too, from TypeScript 5.5
    expect(filter(task => task.status === "done", tasks)).type.toBe<
      DoneTask[]
    >()

    {
      // A value of the union type keeps every member
      const status = tasks[0]?.status ?? "open"

      expect(filter(isMatch({ status }), tasks)).type.toBe<Task[]>()
    }

    {
      // A value narrows the type of its key
      type Item = { id: number; status: "done" | "open" }
      const items: Item[] = [{ id: 1, status: "done" }]

      expect(filter(isMatch({ status: "done" }), items)).type.toBe<
        { id: number; status: "done" }[]
      >()

      // A predicate narrows nothing, and gets the type of its key
      expect(
        filter(
          isMatch({
            id: id => {
              expect(id).type.toBe<number>()

              return id > 1
            },
          }),
          items
        )
      ).type.toBe<Item[]>()
    }

    {
      // A type guard drops the values it excludes
      type Todo = { id: number; ownerId: number | null }
      const todos: Todo[] = [{ id: 1, ownerId: null }]

      expect(filter(isMatch({ ownerId: isSomething }), todos)).type.toBe<
        { id: number; ownerId: number }[]
      >()
    }

    {
      // A type guard on an optional key makes it required
      type Todo = { id: number; at?: number }
      const todos: Todo[] = [{ id: 1 }]

      expect(filter(isMatch({ at: isSomething }), todos)).type.toBe<
        { id: number; at: number }[]
      >()
    }

    {
      // In an if, with no other context
      const [task] = tasks

      if (task !== undefined && isMatch({ status: "done" })(task)) {
        expect(task).type.toBe<DoneTask>()
      }
    }

    {
      // In a pipe with a declared function type
      type FindDoneAts = (tasks: Task[]) => number[]

      const findDoneAts: FindDoneAts = pipe(
        filter(isMatch({ status: "done" })),
        map(read("at"))
      )

      expect(findDoneAts).type.toBe<FindDoneAts>()
    }
  })

  test("isMatch - invalid matcher of a type guard", () => {
    type Task = { id: number; status: "done" | "open" }
    const tasks: Task[] = [{ id: 1, status: "done" }]

    // @ts-expect-error Property 'doen' is missing in type 'Task' but required in type 'MissingKeys<...>'.
    filter(isMatch({ doen: true }), tasks)

    // @ts-expect-error Type '"dnoe"' is not assignable to type 'KeyMatcher<"done" | "open"> | undefined'.
    filter(isMatch({ status: "dnoe" }), tasks)
  })

  test("isMatch - invalid input", () => {
    const input = { id: 1, name: "John" }

    // @ts-expect-error Type 'string' is not assignable to type 'KeyMatcher<number> | undefined'.
    isMatch({ id: "uuid" }, input)

    // an array is read as a pipe, never as a value: match it with a predicate
    // @ts-expect-error Type '[string]' is not assignable to type 'KeyMatcher<string[]> | undefined'.
    isMatch({ tags: ["a"] }, { tags: ["a"] })

    // @ts-expect-error Type '42' has no properties in common with type 'Matcher<...>'.
    isMatch(42, input)

    // @ts-expect-error Argument of type 'null' is not assignable to parameter of type 'Matcher<...>'.
    isMatch(null, input)
  })
})

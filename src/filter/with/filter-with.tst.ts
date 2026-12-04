import { expect, test, describe } from "tstyche"

import { filterWith } from "./filter-with.js"
import { isSomething } from "../../is/is.js"
import { map } from "../../map/map.js"
import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"

describe("filterWith", () => {
  test("filterWith - uncurried", () => {
    {
      const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

      expect(
        filterWith(
          {
            id: field => {
              expect(field).type.toBe<number>()

              return isSomething(field)
            },
          },
          input
        )
      ).type.toBe<{ id: number }[]>()
    }

    expect(filterWith({ id: isSomething }, [] as { id: number }[])).type.toBe<
      { id: number }[]
    >()

    {
      // a readonly array is accepted
      const input: readonly { id: number }[] = [{ id: 1 }, { id: 2 }]

      expect(filterWith({ id: 1 }, input)).type.toBe<{ id: number }[]>()
    }
  })

  test("filterWith - curried", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    // The step takes its item type from the input it gets
    expect(
      filterWith({
        id: isSomething,
      })(input)
    ).type.toBe<{ id: number }[]>()

    {
      const isPositive = (x: number): boolean => x > 0

      expect(
        filterWith({
          id: isPositive,
        })(input)
      ).type.toBe<{ id: number }[]>()
    }
  })

  test("filterWith - in a declared pipe", () => {
    type Todo = { id: number; done: boolean }
    type FindDoneIds = (todos: Todo[]) => number[]

    // The declared type gives the step its item type, and the predicate its
    // value type
    const findDoneIds: FindDoneIds = pipe(
      filterWith({
        done: done => {
          expect(done).type.toBe<boolean>()

          return done
        },
      }),
      map(read("id"))
    )

    expect(findDoneIds).type.toBe<FindDoneIds>()

    const useFindDoneIds = (fn: FindDoneIds) => fn

    useFindDoneIds(
      pipe(
        // @ts-expect-error Object literal may only specify known properties, and 'doen' does not exist in type 'Matcher<NoInfer<Todo>>'.
        filterWith({ doen: true }),
        map(read("id"))
      )
    )
  })

  test("filterWith - invalid input", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    // @ts-expect-error Type 'string' is not assignable to type
    filterWith({ id: "uuid" }, input)

    // A key is always a key: negate with `not`, eg. `{ id: not(isEqual(2)) }`
    // @ts-expect-error Object literal may only specify known properties, and '"!id"' does not exist in type 'Matcher<...>'.
    filterWith({ "!id": 2 }, input)

    // @ts-expect-error Type '[string]' is not assignable to type 'KeyMatcher<string[]> | undefined'.
    filterWith({ tags: ["a"] }, [{ tags: ["a"] }])
  })
})

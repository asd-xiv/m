import { expect, test, describe } from "tstyche"

import { findWith } from "./find-with.js"
import { isSomething } from "../../is/is.js"

describe("findWith", () => {
  test("findWith - uncurried", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    expect(
      findWith(
        {
          id: field => {
            expect(field).type.toBe<number>()

            return isSomething(field)
          },
        },
        input
      )
    ).type.toBe<{ id: number } | undefined>()

    {
      // a readonly array is accepted
      const input: readonly { id: number }[] = [{ id: 1 }, { id: 2 }]

      expect(findWith({ id: 1 }, input)).type.toBe<{ id: number } | undefined>()
    }
  })

  test("findWith - curried", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    expect(
      findWith({
        id: isSomething,
      })(input)
    ).type.toBe<{ id: number } | undefined>()
  })

  test("findWith - as a declared step", () => {
    type Todo = { id: number; done: boolean }
    type FindDone = (todos: Todo[]) => Todo | undefined

    // The declared type gives the step its item type, and the predicate its
    // value type
    const findDone: FindDone = findWith({
      done: done => {
        expect(done).type.toBe<boolean>()

        return done
      },
    })

    expect(findDone).type.toBe<FindDone>()

    const useFindDone = (fn: FindDone) => fn

    // @ts-expect-error Object literal may only specify known properties, and 'doen' does not exist in type 'Matcher<NoInfer<Todo>>'.
    useFindDone(findWith({ doen: true }))
  })

  test("findWith - invalid input", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    // @ts-expect-error Type 'string' is not assignable to type
    findWith({ id: "uuid" }, input)

    // @ts-expect-error Type '[string]' is not assignable to type 'KeyMatcher<string[]> | undefined'.
    findWith({ tags: ["a"] }, [{ tags: ["a"] }])
  })
})

import { expect, test, describe } from "tstyche"

import { removeWith } from "./remove-with.js"
import { isSomething } from "../../is/is.js"

describe("removeWith", () => {
  test("removeWith - uncurried", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    expect(
      removeWith(
        {
          id: field => {
            expect(field).type.toBe<number>()

            return isSomething(field)
          },
        },
        input
      )
    ).type.toBe<{ id: number }[]>()

    expect(removeWith({ id: isSomething }, [] as { id: number }[])).type.toBe<
      { id: number }[]
    >()
  })

  test("removeWith - readonly input", () => {
    const input: readonly { id: number }[] = []

    expect(removeWith({ id: isSomething }, input)).type.toBe<{ id: number }[]>()
  })

  test("removeWith - curried", () => {
    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    // The step takes its item type from the input it gets
    expect(
      removeWith({
        id: isSomething,
      })(input)
    ).type.toBe<{ id: number }[]>()

    const isPositive = (x: number): boolean => x > 0

    expect(
      removeWith({
        id: isPositive,
      })(input)
    ).type.toBe<{ id: number }[]>()
  })

  test("removeWith - as a declared step", () => {
    type Todo = { id: number; done: boolean }
    type RemoveDone = (todos: Todo[]) => Todo[]

    // The declared type gives the step its item type, and the predicate its
    // value type
    const removeDone: RemoveDone = removeWith({
      done: done => {
        expect(done).type.toBe<boolean>()

        return done
      },
    })

    expect(removeDone).type.toBe<RemoveDone>()

    const useRemoveDone = (fn: RemoveDone) => fn

    // @ts-expect-error Object literal may only specify known properties, and 'doen' does not exist in type 'Matcher<NoInfer<Todo>>'.
    useRemoveDone(removeWith({ doen: true }))
  })

  test("removeWith - invalid input", () => {
    // @ts-expect-error ... is not assignable to parameter of type ... input: readonly PlainObject[]]'.
    removeWith({ id: isSomething }, { id: 1 })

    const input = [{ id: 1 }, { id: 2 }, { id: 3 }]

    // @ts-expect-error Type 'string' is not assignable to type 'KeyMatcher<number> | undefined'.
    removeWith({ id: "uuid" }, input)

    // @ts-expect-error Type '[number, number]' is not assignable to type 'KeyMatcher<number> | undefined'.
    removeWith({ id: [1, 2] }, input)
  })
})

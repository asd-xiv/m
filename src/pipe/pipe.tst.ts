import { expect, test, describe } from "tstyche"

import { pipe } from "./pipe.js"
import { flatten } from "../flatten/flatten.js"
import { isEqual } from "../is-equal/is-equal.js"
import { map } from "../map/map.js"
import { read } from "../read/read.js"
import { take } from "../take/take.js"

type Todo = { id: number; tags: number[][] }

const inc = (input: number): number => input + 1
const toString = (input: number): string => String(input)
const getLength = (input: string): number => input.length

describe("pipe", () => {
  test("pipe - uncurried", () => {
    expect(pipe(inc)(2)).type.toBe<number>()

    expect(pipe(inc, inc)(2)).type.toBe<number>()

    expect(pipe(inc, toString)(2)).type.toBe<string>()

    expect(pipe(inc, toString, getLength)(2)).type.toBe<number>()
  })

  test("pipe - invalid input", () => {
    // @ts-expect-error Argument of type ... is not assignable to parameter of type ...
    pipe(toString, inc)
  })

  test("pipe - typed by its declaration", () => {
    type FindTagIds = (todo: Todo) => number[]
    type FindFirstIds = (todos: Todo[]) => number[]

    // The declared type gives a generic first step its input
    const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))
    const findFirstIds: FindFirstIds = pipe(
      take(2),
      map(todo => todo.id)
    )

    expect(findTagIds).type.toBe<FindTagIds>()
    expect(findFirstIds).type.toBe<FindFirstIds>()

    const useFindTagIds = (fn: FindTagIds) => fn

    // A result that does not fit the declared type
    // @ts-expect-error ... 'UnaryMorphism<Todo, boolean>' is not assignable to parameter of type 'FindTagIds'.
    useFindTagIds(pipe(read("id"), isEqual(1)))
  })

  test("pipe - a generic first step needs a declared type", () => {
    pipe(
      // @ts-expect-error ... '<S extends Sequence>(input: S) => Cut<S>' ...
      take(2),
      map((todo: Todo) => todo.id)
    )
  })

  test("pipe - 10 steps", () => {
    expect(
      pipe(inc, inc, inc, inc, inc, inc, inc, inc, inc, toString)(2)
    ).type.toBe<string>()

    // @ts-expect-error Expected 1-10 arguments, but got 11.
    pipe(inc, inc, inc, inc, inc, inc, inc, inc, inc, inc, toString)
  })
})

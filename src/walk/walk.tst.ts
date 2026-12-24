import { describe, expect, test } from "tstyche"

import { walk } from "./walk.ts"
import type { WalkPath } from "./walk.ts"
import { isNumber, isString } from "../is/is.ts"
import { pipe } from "../pipe/pipe.ts"
import { read } from "../read/read.ts"
import { trim } from "../trim/trim.ts"
import { when } from "../when/when.ts"

type Todo = { title: string; tags: string[] }

declare const saveTodo: (todo: Todo) => void

const trimStrings = when(isString, trim)

describe("walk", () => {
  test("walk - uncurried", () => {
    expect(walk(trimStrings, { title: " a " })).type.toBe<unknown>()

    // TypeScript cannot know what the step returns, so name the output type.
    // `NoInfer` stops TypeScript from taking it from where the result goes
    expect(walk<Todo>(trimStrings, { title: " a ", tags: [] })).type.toBe<
      NoInfer<Todo>
    >()

    expect(
      walk([trimStrings, when(isNumber, String)], [" a ", 7])
    ).type.toBe<unknown>()

    expect(
      walk({ enter: trimStrings, cycle: "[Circular]" }, { title: " a " })
    ).type.toBe<unknown>()
  })

  test("walk - curried", () => {
    expect(walk(trimStrings)).type.toBe<(input: unknown) => unknown>()

    expect(walk<Todo>(trimStrings)).type.toBe<
      (input: unknown) => NoInfer<Todo>
    >()

    {
      // name the output type of walk, and the next step gets it
      const findTitle = pipe(walk<Todo>(trimStrings), read("title"))

      expect(findTitle).type.toBe<(input: unknown) => string>()
    }

    walk({
      enter: trimStrings,
      cycle: path => {
        expect(path).type.toBe<WalkPath>()

        return "[Circular]"
      },
    })
  })

  test("walk - invalid input", () => {
    // A step gets any value, so it takes unknown, and trim takes a string
    // @ts-expect-error ... 'TrimFn' is not assignable to ... 'WalkOptions'
    walk(trim)

    // TypeScript does not take the output type from where the result goes
    // @ts-expect-error ... type 'unknown' is not assignable to ... type 'Todo'
    saveTodo(walk(trimStrings, { title: " a ", tags: [] }))

    // A cycle value is never an array: m reads an array as a pipe
    // @ts-expect-error ... cycle: [string]; }' is not assignable to parameter of type 'WalkOptions'
    walk({ enter: trimStrings, cycle: ["[Circular]"] })
  })
})

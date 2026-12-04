import { expect, test, describe } from "tstyche"

import { pipeP } from "./pipe-p.js"
import { read } from "../../read/read.js"

type Todo = { id: number; title: string }

const inc = (input: number): number => input + 1
const incP = (input: number): Promise<number> => Promise.resolve(input + 1)
const toString = (input: number): string => String(input)

describe("pipeP", () => {
  test("pipeP - uncurried", () => {
    expect(pipeP(incP)(2)).type.toBe<Promise<number>>()

    expect(pipeP(incP, inc)(2)).type.toBe<Promise<number>>()

    expect(pipeP(incP, toString)(2)).type.toBe<Promise<string>>()

    expect(pipeP(incP, inc, toString)(2)).type.toBe<Promise<string>>()
  })

  test("pipeP - 10 steps", () => {
    expect(
      pipeP(incP, inc, incP, inc, incP, inc, incP, inc, incP, toString)(2)
    ).type.toBe<Promise<string>>()

    // @ts-expect-error Expected 1-10 arguments, but got 11.
    pipeP(inc, inc, inc, inc, inc, inc, inc, inc, inc, inc, toString)
  })

  test("pipeP - typed by its declaration", () => {
    type FindNextId = (todo: Todo) => Promise<number>

    // The declared type gives a generic first step its input
    const findNextId: FindNextId = pipeP(read("id"), incP)

    expect(findNextId).type.toBe<FindNextId>()
  })

  test("pipeP - a generic first step needs a declared type", () => {
    // @ts-expect-error ... 'UnaryMorphism<unknown, MaybePromise<number>>'.
    pipeP(read("id"), incP)
  })
})

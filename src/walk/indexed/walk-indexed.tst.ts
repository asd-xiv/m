import { describe, expect, test } from "tstyche"

import { pipe } from "../../pipe/pipe.js"
import { read } from "../../read/read.js"
import type { WalkPath } from "../walk.js"
import { walkIndexed } from "./walk-indexed.js"

type Log = { user: { name: string; password: string } }

declare const saveLog: (log: Log) => void

const hidePassword = (value: unknown, path: WalkPath): unknown =>
  path.at(-1) === "password" ? "[Hidden]" : value

describe("walkIndexed", () => {
  test("walkIndexed - uncurried", () => {
    expect(walkIndexed(hidePassword, { user: {} })).type.toBe<unknown>()

    // TypeScript cannot know what the callback returns, so name the output type
    expect(walkIndexed<Log>(hidePassword, { user: {} })).type.toBe<
      NoInfer<Log>
    >()

    expect(
      walkIndexed({ enter: hidePassword, cycle: "[Circular]" }, { user: {} })
    ).type.toBe<unknown>()

    walkIndexed((value, path) => {
      expect(value).type.toBe<unknown>()
      expect(path).type.toBe<WalkPath>()

      return value
    }, {})
  })

  test("walkIndexed - curried", () => {
    expect(walkIndexed(hidePassword)).type.toBe<(input: unknown) => unknown>()

    {
      // name the output type of walkIndexed, and the next step gets it
      const findName = pipe(
        walkIndexed<Log>(hidePassword),
        read(["user", "name"])
      )

      expect(findName).type.toBe<(input: unknown) => string>()
    }
  })

  test("walkIndexed - invalid input", () => {
    // A pipe calls each step with one value, so its steps would never get the
    // path
    // @ts-expect-error ... '((value: unknown, path: WalkPath) => unknown)[]' is not assignable to ... 'WalkIndexedOptions'
    walkIndexed([hidePassword])

    // TypeScript does not take the output type from where the result goes
    // @ts-expect-error ... type 'unknown' is not assignable to ... type 'Log'
    saveLog(walkIndexed(hidePassword, { user: {} }))
  })
})

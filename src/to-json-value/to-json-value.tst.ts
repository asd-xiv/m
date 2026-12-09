import { describe, expect, test } from "tstyche"

import { toJsonValue } from "./to-json-value.js"
import { pipe } from "../pipe/pipe.js"
import { read } from "../read/read.js"

type LogEntry = { level: string; tags: string[] }

declare const sendLog: (entry: LogEntry) => void

describe("toJsonValue", () => {
  test("toJsonValue - uncurried", () => {
    expect(toJsonValue(new Map([["a", 1n]]))).type.toBe<unknown>()

    // TypeScript cannot know what comes out, so name the output type
    expect(
      toJsonValue<LogEntry>({ level: "info", tags: new Set(["a"]) })
    ).type.toBe<NoInfer<LogEntry>>()
  })

  test("toJsonValue - in a pipe", () => {
    expect(pipe(toJsonValue, JSON.stringify)).type.toBe<
      (input: unknown) => string
    >()

    expect(pipe(toJsonValue<LogEntry>, read("level"))).type.toBe<
      (input: unknown) => string
    >()
  })

  test("toJsonValue - invalid input", () => {
    // TypeScript does not take the output type from where the result goes
    // @ts-expect-error ... type 'unknown' is not assignable to ... type 'LogEntry'
    sendLog(toJsonValue({ level: "info", tags: new Set(["a"]) }))
  })
})

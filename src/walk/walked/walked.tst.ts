import { describe, expect, test } from "tstyche"

import { walked } from "./walked.ts"
import type { Walked } from "./walked.ts"

describe("walked", () => {
  test("walked - uncurried", () => {
    expect(walked("… 2 more")).type.toBe<Walked<string>>()
    expect(walked({ id: 1 })).type.toBe<Walked<{ id: number }>>()
  })
})

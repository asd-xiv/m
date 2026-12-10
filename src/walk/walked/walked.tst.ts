import { describe, expect, test } from "tstyche"

import { walked } from "./walked.js"
import type { Walked } from "./walked.js"

describe("walked", () => {
  test("walked - uncurried", () => {
    expect(walked("… 2 more")).type.toBe<Walked<string>>()
    expect(walked({ id: 1 })).type.toBe<Walked<{ id: number }>>()
  })
})

import test from "tape"

import { walked } from "./walked.js"
import { isPlainObject } from "../../is/is.js"
import { walk } from "../walk.js"

test("walked - valid", t => {
  const cut = (value: unknown): unknown => {
    if (typeof value === "string") {
      return value.slice(0, 3)
    }

    if (!Array.isArray(value) || value.length <= 2) {
      return value
    }

    const items: unknown[] = value

    return [...items.slice(0, 2), walked(`… ${items.length - 2} more`)]
  }

  t.deepEqual(
    walk(cut, ["alpha", "beta", "gamma", "delta"]),
    ["alp", "bet", "… 2 more"],
    "given [a marker the step wraps] should [keep the marker as it is]"
  )

  {
    const marker = walked("…")

    t.deepEqual(
      [Object.isFrozen(marker), isPlainObject(marker)],
      [true, false],
      "given [a walked value] should [be frozen, and not a plain object]"
    )
  }

  t.end()
})

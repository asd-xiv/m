import { expect, test } from "tstyche"

import { trimEnd } from "./trim-end.js"
import type { TrimFn } from "../_utils/trim.js"

test("trimEnd", () => {
  // given [trimEnd] should [have the type of trim, which trim.tst.ts tests]
  {
    expect(trimEnd).type.toBe<TrimFn>()
  }
})

import { expect, test } from "tstyche"

import { trimEnd } from "./trim-end.ts"
import type { TrimFn } from "../_utils/trim.ts"

test("trimEnd", () => {
  // given [trimEnd] should [have the type of trim, which trim.tst.ts tests]
  {
    expect(trimEnd).type.toBe<TrimFn>()
  }
})

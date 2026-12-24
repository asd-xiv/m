import { expect, test } from "tstyche"

import { trimStart } from "./trim-start.ts"
import type { TrimFn } from "../_utils/trim.ts"

test("trimStart", () => {
  // given [trimStart] should [have the type of trim, which trim.tst.ts tests]
  {
    expect(trimStart).type.toBe<TrimFn>()
  }
})

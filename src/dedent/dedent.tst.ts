import { describe, expect, test } from "tstyche"

import { dedent } from "./dedent.js"
import { map } from "../map/map.js"
import { pipe } from "../pipe/pipe.js"
import { trim } from "../trim/trim.js"

describe("dedent", () => {
  test("dedent - uncurried", () => {
    // One string in, one string out: no options, and no tag form
    expect(dedent).type.toBe<(input: string) => string>()

    expect(dedent("    a\n      b")).type.toBe<string>()

    expect(map(dedent, ["  a", "\tb"])).type.toBe<string[]>()

    expect(pipe(dedent, trim({ chars: "\n" }))).type.toBe<
      (input: string) => string
    >()
  })

  test("dedent - invalid input", () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'string'
    dedent(42)
  })
})

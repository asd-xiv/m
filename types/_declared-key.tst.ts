import { describe, expect, test } from "tstyche"

// From the entry file, because `@asd14/m/types` exports this type
import type { DeclaredKey } from "./index.ts"

describe("DeclaredKey", () => {
  test("DeclaredKey - declared keys", () => {
    expect<DeclaredKey<{ id: number; title?: string }>>().type.toBe<
      "id" | "title"
    >()
  })

  test("DeclaredKey - index signature", () => {
    type Params = { [key: string]: unknown; todoId: number }
    type Dataset = { [key: `data-${string}`]: string; id: string }

    expect<DeclaredKey<Params>>().type.toBe<"todoId">()
    expect<DeclaredKey<Dataset>>().type.toBe<"id">()
    expect<DeclaredKey<Record<string, unknown>>>().type.toBe<never>()
  })

  test("DeclaredKey - optional key next to an index signature", () => {
    type Params = { [key: string]: unknown; todoId?: number }

    expect<DeclaredKey<Params>>().type.toBe<"todoId">()
  })

  test("DeclaredKey - union", () => {
    type Params =
      | { [key: string]: unknown; todoId: number; tagId: number }
      | { [key: string]: unknown; todoId: number }

    expect<DeclaredKey<Params>>().type.toBe<"todoId">()
  })
})

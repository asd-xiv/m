import { describe, expect, test } from "tstyche"

import { toJsonNode } from "./to-json-node.js"
import type { WalkStep } from "../../walk/walk.js"

describe("toJsonNode", () => {
  test("toJsonNode - uncurried", () => {
    expect(toJsonNode(new Set(["a"]))).type.toBe<unknown>()

    // TypeScript cannot know what comes out, so name the output type
    expect(toJsonNode<string[]>(new Set(["a"]))).type.toBe<NoInfer<string[]>>()
  })

  test("toJsonNode - in a walk", () => {
    expect(toJsonNode).type.toBeAssignableTo<WalkStep>()
  })
})

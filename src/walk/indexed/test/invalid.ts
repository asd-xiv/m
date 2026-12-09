import test from "tape"

import type { WalkPath } from "../../walk.js"
import { walkIndexed } from "../walk-indexed.js"

const hidePassword = (value: unknown, path: WalkPath): unknown =>
  path.at(-1) === "password" ? "[Hidden]" : value

test("walkIndexed - invalid", t => {
  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'WalkIndexedOptions'
    () => walkIndexed(42, {}),
    /@asd14\/m\/walkIndexed: expected 'options' to be 'Function' or 'Object', got 'Number'/,
    "given [options that are neither a function nor an object] should [throw TypeError]"
  )

  // A pipe calls each step with one value, so its steps would never get the
  // path
  t.throws(
    // @ts-expect-error ... type '((value: unknown, path: WalkPath) => unknown)[]' is not assignable to ... type 'WalkIndexedOptions'
    () => walkIndexed([hidePassword], {}),
    /@asd14\/m\/walkIndexed: expected 'options' to be 'Function' or 'Object', got 'Array'/,
    "given [a pipe array] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '{}' is not assignable to ... type 'WalkIndexedOptions'
    () => walkIndexed({}, {}),
    /@asd14\/m\/walkIndexed: expected 'options.enter' to be 'Function', got 'Undefined'/,
    "given [options without enter] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '((value: unknown, path: WalkPath) => unknown)[]' is not assignable to ... type 'WalkIndexedCallback'
    () => walkIndexed({ enter: [hidePassword] }, {}),
    /@asd14\/m\/walkIndexed: expected 'options.enter' to be 'Function', got 'Array'/,
    "given [a pipe array as enter] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'never[]' is not assignable to ... type 'WalkCycle | undefined'
    () => walkIndexed({ enter: hidePassword, cycle: [] }, {}),
    /@asd14\/m\/walkIndexed: expected 'options.cycle' to be 'NonEmpty', got 'Empty'/,
    "given [an empty pipe array as cycle] should [throw TypeError]"
  )

  {
    const todo: Record<string, unknown> = { title: "a" }

    todo["self"] = todo

    t.throws(
      () => walkIndexed(hidePassword, todo),
      /@asd14\/m\/walkIndexed: expected 'input.self' to be 'Acyclic', got 'Cycle' to 'input'/,
      "given [a cycle and no cycle option] should [throw TypeError]"
    )
  }

  t.end()
})

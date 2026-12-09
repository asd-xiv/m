import test from "tape"

import { isString } from "../../is/is.js"
import { trim } from "../../trim/trim.js"
import { when } from "../../when/when.js"
import { walk } from "../walk.js"

const trimStrings = when(isString, trim)

test("walk - invalid", t => {
  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'WalkOptions'
    () => walk(42, {}),
    /@asd14\/m\/walk: expected 'options' to be 'Function', 'Array' or 'Object', got 'Number'/,
    "given [options that are neither a function, an array nor an object] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '{}' is not assignable to ... type 'WalkOptions'
    () => walk({}, {}),
    /@asd14\/m\/walk: expected 'options.enter' to be 'Function' or 'Array', got 'Undefined'/,
    "given [options without enter] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'UnaryMorphism<any, unknown>'
    () => walk([trimStrings, 42], {}),
    /@asd14\/m\/walk: expected 'options\[1]' to be 'Function', got 'Number'/,
    "given [a pipe array with a number] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'never[]' is not assignable to ... type 'WalkCycle | undefined'
    () => walk({ enter: trimStrings, cycle: [] }, {}),
    /@asd14\/m\/walk: expected 'options.cycle' to be 'NonEmpty', got 'Empty'/,
    "given [an empty pipe array as cycle] should [throw TypeError]"
  )

  {
    const todo: Record<string, unknown> = { title: " a " }

    todo["self"] = todo

    t.throws(
      () => walk(trimStrings, todo),
      /@asd14\/m\/walk: expected 'input.self' to be 'Acyclic', got 'Cycle' to 'input'/,
      "given [a cycle and no cycle option] should [throw TypeError]"
    )
  }

  t.end()
})

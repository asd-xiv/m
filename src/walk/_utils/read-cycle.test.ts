import test from "tape"

import { _readCycle } from "./read-cycle.js"

test("_readCycle - valid", t => {
  t.equal(
    _readCycle({ cycle: "[Circular]" }, { fnName: "walk" }),
    "[Circular]",
    "given [a value] should [return it]"
  )

  const formatCycle = (path: readonly unknown[]): string =>
    `[Circular: ${String(path.length)}]`

  t.equal(
    _readCycle({ cycle: formatCycle }, { fnName: "walk" }),
    formatCycle,
    "given [a function] should [return it]"
  )

  // _readCycle returns unknown, since cycle can be any value. The test names
  // the type of the function a pipe array becomes
  const cycle = _readCycle(
    { cycle: [(path: readonly unknown[]) => path.length, String] },
    { fnName: "walk" }
  ) as (path: readonly unknown[]) => unknown

  t.equal(
    cycle(["team", 0]),
    "2",
    "given [a pipe array] should [return a function that calls each step on the path]"
  )

  t.equal(
    _readCycle({}, { fnName: "walk" }),
    undefined,
    "given [no cycle key] should [return undefined]"
  )

  t.end()
})

test("_readCycle - edge", t => {
  const options: Record<string, unknown> = {}

  Object.setPrototypeOf(options, { cycle: "[Circular]" })

  t.equal(
    _readCycle(options, { fnName: "walk" }),
    undefined,
    "given [an inherited cycle key] should [return undefined, as it reads only an own key]"
  )

  t.end()
})

test("_readCycle - invalid", t => {
  t.throws(
    () => _readCycle({ cycle: [] }, { fnName: "walkIndexed" }),
    /@asd14\/m\/walkIndexed: expected 'options\.cycle' to be 'NonEmpty', got 'Empty'/,
    "given [an empty pipe array] should [throw TypeError that names the function and the option]"
  )

  t.end()
})

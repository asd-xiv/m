import test from "tape"

import { _setOwn } from "./set-own.ts"
import type { PlainObject } from "../../types/object.ts"

test("_setOwn - valid", t => {
  {
    const target: PlainObject = {}

    _setOwn(target, "a", 1)

    t.deepEqual(target, { a: 1 }, "given [a key] should [set it]")
  }

  {
    const target: PlainObject = { a: 1 }

    _setOwn(target, "a", 2)

    t.deepEqual(target, { a: 2 }, "given [an existing key] should [overwrite]")
  }

  t.end()
})

test("_setOwn - edge", t => {
  const target: PlainObject = {}

  _setOwn(target, "__proto__", { polluted: true })

  t.deepEqual(
    {
      keys: Object.keys(target),
      isPrototypeKept: Object.getPrototypeOf(target) === Object.prototype,
      hasCopiedValueKeys: Object.hasOwn(target, "polluted"),
      isOtherObjectPolluted: "polluted" in {},
    },
    {
      keys: ["__proto__"],
      isPrototypeKept: true,
      hasCopiedValueKeys: false,
      isOtherObjectPolluted: false,
    },
    "given [__proto__] should [set an own key, copy none of the value's keys, and not change the prototype]"
  )

  t.end()
})

test("_setOwn - invalid input", t => {
  t.throws(
    () => {
      // @ts-expect-error -- testing that nothing is checked
      _setOwn(null, "a", 1)
    },
    TypeError,
    "given [a null target] should [throw the native error, no check]"
  )

  t.end()
})

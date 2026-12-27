import test from "tape"

import { pluck } from "../pluck.ts"

test("pluck - edge", t => {
  // A response can contain items that its type does not
  {
    const response = `[
      { "title": "Buy milk" },
      { "title": null },
      { "__proto__": { "title": "Release v1" } },
      {},
      null,
      "text",
      ["Release v1"]
    ]`
    const items = JSON.parse(response) as Record<string, unknown>[]

    t.deepEqual(
      pluck("title", items),
      ["Buy milk", null, undefined, undefined, undefined, undefined, undefined],
      "given [items without the key, or not objects] should [return undefined in their place]"
    )

    t.deepEqual(
      pluck("toString", items),
      items.map(() => undefined),
      "given [a key only on the prototype] should [return undefined for each item]"
    )
  }

  {
    const posts = Object.freeze([Object.freeze({ title: "Buy milk" })])

    t.deepEqual(
      pluck("title", posts),
      ["Buy milk"],
      "given [a frozen array] should [return a new array]"
    )
  }

  t.end()
})

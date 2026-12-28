import test from "tape"

import { map } from "../../map/map.ts"
import { pipe } from "../../pipe/pipe.ts"
import { omit } from "../omit.ts"

type User = { id: number; name: string; password: string; token?: string }

const ada: User = { id: 1, name: "Ada", password: "x1", token: "t1" }
const bob: User = { id: 2, name: "Bob", password: "x2" }

test("omit - valid", t => {
  t.deepEqual(
    omit(["password", "token"], ada),
    { id: 1, name: "Ada" },
    "given [keys and an object] should [return the object without those keys]"
  )

  {
    const copy = omit([], bob)

    t.deepEqual(
      { copy, isSameObject: copy === bob },
      { copy: { id: 2, name: "Bob", password: "x2" }, isSameObject: false },
      "given [no keys] should [return a copy with every key]"
    )
  }

  // Curried
  t.deepEqual(
    map(omit(["password", "token"]), [ada, bob]),
    [
      { id: 1, name: "Ada" },
      { id: 2, name: "Bob" },
    ],
    "given [a list of users, one without a token] should [leave the keys out of each user]"
  )

  // In a pipe
  {
    type ToJson = (user: User) => string

    const toJson: ToJson = pipe(omit(["password", "token"]), JSON.stringify)

    t.equal(
      toJson(ada),
      '{"id":1,"name":"Ada"}',
      "given [a pipe with a declared type] should [pass the object on without the keys]"
    )
  }

  t.end()
})

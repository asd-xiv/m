# Prototype pollution tests

Tests are the primary way users learn how a function works. For a function that
writes keys from input, eg. `write`, `merge` or `groupBy`, they also show the
one thing a user cannot see from a call: what happens when the input comes from
an attacker. A request body can contain a key named `__proto__`, and assigning
that key to an object replaces the object's prototype.

m gives such a key no special meaning: `__proto__` and `constructor` are
ordinary own keys, and the prototype never changes. A test of a function that
writes keys shows that, for each payload below. The reader should learn:

- **Which payloads reach a prototype** — and that the function stops each one
- **What the function returns instead** — an own key they can read back, or an
  error that names the bad part

## The payloads

| Payload                                 | Reaches the prototype through                    |
| :-------------------------------------- | :----------------------------------------------- |
| `JSON.parse('{"__proto__": {"x": 1}}')` | an own `__proto__` key, assigned to the result   |
| `"__proto__.x"`, `["__proto__", "x"]`   | a path segment                                   |
| `["constructor", "prototype", "x"]`     | the constructor's prototype                      |
| `[["__proto__"]]`, a key in an array    | a key that is not a string, coerced at the write |
| `"constructor"`, prototype frozen       | an assignment to a read-only inherited key       |

Test each payload the function can receive: a path payload for `write` and
`unflatten`, a key payload for `zipToObject` and `pick`, a JSON payload for
every function that copies the keys of an object.

## Full example

```ts
// write.test.ts
import test from "tape"

import { write } from "./write.js"
import { read } from "../read/read.js"

test("write - prototype pollution", t => {
  {
    const result = write(["__proto__", "x"], 1, {})

    t.deepEqual(
      {
        keys: Object.keys(result),
        isPrototypeKept: Object.getPrototypeOf(result) === Object.prototype,
        isOtherObjectPolluted: "x" in {},
      },
      {
        keys: ["__proto__"],
        isPrototypeKept: true,
        isOtherObjectPolluted: false,
      },
      "given [a __proto__ segment] should [write an own key, and not change the prototype]"
    )
  }

  {
    const result = write("constructor", 2, {})

    t.deepEqual(
      { withDot: result.constructor, withRead: read("constructor")(result) },
      { withDot: 2, withRead: 2 },
      "given [the key constructor] should [read back the written value, with a dot and with read]"
    )
  }

  t.end()
})
```

## Rules

### Assert four facts per payload, in one `deepEqual`

| Fact                    | Assert                                                 |
| :---------------------- | :----------------------------------------------------- |
| the key is an own key   | `Object.keys(result)`, or `Object.hasOwn(result, key)` |
| it reads back           | with a dot, with brackets and with `read`              |
| the prototype stays     | `Object.getPrototypeOf(result) === Object.prototype`   |
| no other object changed | a fresh `{}` lacks the payload's key, eg. `"x" in {}`  |

One fact alone misses a case. A result with a replaced prototype still reads
`result.x` as `1`, so only the prototype check catches it.

Name each fact as a key of the compared object, so a failure names the fact.

### Expose before you fix

Run a new test against the code before the fix, and see it fail. A test that
passes on both sides proves nothing: an assignment to `constructor` already
creates an own key while `Object.prototype` is writable, so that test exposes a
bug only with a frozen prototype.

### A frozen prototype gets its own file

`Object.freeze(Object.prototype)` reaches every test that runs after it in the
same process. `node --test` runs each file in its own process, so put the freeze
in a file of its own, next to the function:

```ts
// set-own.frozen-prototype.test.ts
import test from "tape"

import { _setOwn } from "./set-own.js"
import type { PlainObject } from "../../types/object.js"

// An app can freeze Object.prototype to stop pollution. An assignment to a key
// the prototype has, eg. `constructor`, then throws. This file runs in its own
// process, so the freeze reaches no other test
Object.freeze(Object.prototype)

test("_setOwn - frozen Object.prototype", t => {
  const result: PlainObject = {}

  _setOwn(result, "constructor", "admin")

  t.deepEqual(
    result,
    { constructor: "admin" },
    "given [a key of a frozen Object.prototype] should [set an own key, not throw]"
  )

  t.end()
})
```

### Write keys with `_setOwn`, never `Object.assign`

`Object.assign` and a `for…in` loop that assigns each key reach the `__proto__`
setter, so an own `__proto__` key from `JSON.parse` replaces the prototype of
the target. A spread, `{ ...object }`, and `Object.fromEntries` define keys
instead, and so does `_setOwn`. m copies an object with a spread, eg. the base
of `mergeBy`, and writes each key with `_setOwn`:

```ts
const body = JSON.parse('{"__proto__": {"isAdmin": true}}')

Object.assign({}, body).isAdmin
// => true: the copy's prototype is the attacker's object

merge({}, body).isAdmin
// => undefined: `merge` writes through _setOwn, so "__proto__" is an own key
```

> [!NOTE]\
> A spread is safe only while your build leaves it a spread. A build that
> compiles m's `dist` again for an older target, eg. `tsc` at ES2017 or swc in
> `loose` mode, turns the spread into `Object.assign`, which assigns
> `__proto__`. This happens only if you explicitly set your build to compile
> dependencies, eg. a bundler that transpiles `node_modules`, to a target lower
> than ES2018, the first with object spread.

### Build the result through the function, never by hand

Test the object the function returns. An object built with `Object.create` or a
cast, eg. `Object.create(frozen) as PlainObject`, is one m never writes into, so
its test proves nothing about m.

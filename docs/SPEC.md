---
version: 0.3.0
status: draft
stage: alpha
---

# @asd14/m project specification

> A point-free functional library for TypeScript, with a focus on arrays of
> objects. Data flows top-down through pipes of steps, with no lambda to route
> it, because an array or an object can take the place of a function

**🧩 Arrays as pipes**\
A function slot accepts an array of steps, eg.
`filter([read("id"), isEqual(1)], todos)`, and TypeScript types each step from
the input

**🎯 Matchers and patchers**\
An object filters, eg. `filterWith({ role: "admin" }, users)`, or updates, eg.
`update({ tags: () => [] }, todo)`

**🌲 Immutable**\
No function mutates its input. An array parameter is `readonly T[]`

**🚨 Errors with a path**\
`@asd14/m/filter: expected 'fn[1]' to be 'Function', got 'String'` names the
function and the bad part

<!-- vim-markdown-toc GFM -->

- [Domain Vocabulary](#domain-vocabulary)
- [Principles](#principles)
  - [1. Data flows top-down, effortlessly, through the pipes](#1-data-flows-top-down-effortlessly-through-the-pipes)
- [Rules](#rules)
  - [1. Take the input last, and return a step without it](#1-take-the-input-last-and-return-a-step-without-it)
  - [2. Never share an optional parameter's type with the input](#2-never-share-an-optional-parameters-type-with-the-input)
  - [3. Never mutate the input](#3-never-mutate-the-input)
  - [4. Read an array in a function slot as a pipe](#4-read-an-array-in-a-function-slot-as-a-pipe)
  - [5. Read a matcher as sugar over `isMatch`](#5-read-a-matcher-as-sugar-over-ismatch)
  - [6. Give each concept one rule, in every function](#6-give-each-concept-one-rule-in-every-function)
  - [7. Pass a callback only the item](#7-pass-a-callback-only-the-item)
  - [8. Leave out a feature TypeScript cannot type cleanly](#8-leave-out-a-feature-typescript-cannot-type-cleanly)
  - [9. Meet what users of similar functions expect](#9-meet-what-users-of-similar-functions-expect)
  - [10. Name the function and the path in an error](#10-name-the-function-and-the-path-in-an-error)

<!-- vim-markdown-toc -->

## Domain Vocabulary

| Term           | Means                                                                                                                                                                                                                   |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step           | A one-argument function in a pipe, eg. `trim({ chars: "/" })`.                                                                                                                                                          |
| Predicate      | A function that returns a boolean, eg. `x => x > 18`.                                                                                                                                                                   |
| Predicate step | A step that returns a boolean, eg. `isEqual(1)`.                                                                                                                                                                        |
| Strategy       | `(left, right) =>` one of the two values, eg. `definedWins`.                                                                                                                                                            |
| Comparator     | `(a, b) =>` a number that orders `a` and `b`, as `Array.prototype.sort` accepts. It returns an order, where a strategy returns one of the values, eg. the callback of `sortBy`.                                         |
| Reducer        | `(acc, item) =>` the next `acc`, eg. the callback of `reduce`.                                                                                                                                                          |
| Matcher        | An object, sugar over a predicate. Each key accepts a value, a predicate or an array of steps, see [Read a matcher as sugar over `isMatch`](#5-read-a-matcher-as-sugar-over-ismatch).                                   |
| Patcher        | An object, sugar over a setter. Each key accepts a value, a function `(currentValue, source) => newValue` or an array of steps. `update` and `evolve` write the result to the key. In `evolve`, a key accepts no value. |

## Principles

### 1. Data flows top-down, effortlessly, through the pipes

Each step of a pipe takes what the step above returns. A lambda whose only job
is to route data to a function or a method is effort, even though the pipe
works.

Plain chain of verbs:

```ts
// Effortless: each step takes the output of the step above
pipe(
  read("tags"),
  flatten(1)
)({
  tags: [[1], [2, [3]]]
})
// => [1, 2, [3]]

// Effort: a lambda routes `tags` into a method
pipe(
  read("tags"),
  tags => tags.flat(1)
)({
  tags: [[1], [2, [3]]]
})
// => [1, 2, [3]]
```

Deep TypeScript:

```ts
// Effortless: TypeScript types each step of the array from `todos`
filter([read("id"), isEqual(1)], todos)

// Effort: pipe() wraps the steps, and m's pipe() types `read("id")` before it
// sees `todos`, and fails
filter(pipe(read("id"), isEqual(1)), todos)
```

Object mapping sugar:

```ts
// Effortless: a matcher needs no wrapper, a key's steps are an array, and a
// value matches without `equals`
filterWith(
  {
    email: [split("@"), last, isEqual("acme.com")],
    role: "admin",
    "!deletedAt": isSomething,
  },
  users
)

// Effort, in Ramda: `where` turns the object into a predicate, each key accepts
// only a predicate, and the steps of a key need their own `pipe`
R.filter(
  R.where({
    email: R.pipe(R.split("@"), R.last, R.equals("acme.com")),
    role: R.equals("admin"),
    deletedAt: R.isNil,
  }),
  users
)
```

## Rules

The rules below make the principle testable.

### 1. Take the input last, and return a step without it

A function should curry only its input, the last argument. Eg.
`mergeBy(strategy, defaults)` returns a step, while `mergeBy(strategy)` throws,
because the step needs `defaults` too and there is no other way to pass it.

```ts
// Bad: mergeBy(strategy) returns (a, b) => …, which a pipe cannot call
pipe(mergeBy(definedWins))(incoming)

// Good: the last argument is the data
pipe(mergeBy(definedWins, defaults))(incoming)
// => defaults, with each defined key of incoming on top
```

Strategies are the exception, eg. `definedWins`: they are not curried, because
`mergeBy` and `mergeDeepBy` call one with both values. For a default in a pipe,
use `defaultTo`:

```ts
pipe(read("port"), defaultTo(3000))({ port: undefined })
// => 3000
```

<!--
  sh41: a strategy chooses between two values, so it needs both, and a pipe
  step gets one. A curried signature cannot serve both the merge and a pipe
  step. Decided 2026-12-01.
-->

### 2. Never share an optional parameter's type with the input

When a parameter before the input is optional, eg. the options of `trim`, its
type should never overlap with the input's.

```ts
// Bad: a string can be the text, so `trim("/")` must guess
trim("/")

// Good: an object can never be the text
trim({ chars: "/" })("/usr/local/")
// => "usr/local"

map(trim, ["  a  ", " b"])
// => ["a", "b"]
```

### 3. Never mutate the input

A function should never mutate an input. To update one, it copies only what it
changes, and shares the rest. An array parameter is `readonly T[]`, a returned
array is `T[]`.

```ts
// Bad: Array.prototype.sort sorts in place, and the caller's array changes
const sortAsc = (input: number[]) => input.sort((a, b) => a - b)

// Good
const ids = [3, 1, 2] as const
sort("asc", ids)
// => [1, 2, 3], and `ids` stays [3, 1, 2]
```

### 4. Read an array in a function slot as a pipe

A function slot is a parameter that accepts a function. The function also
accepts an array of steps there, and pipes them. A slot for a reducer, a
comparator or a strategy accepts a function only: m calls it with two values at
once, and a pipe calls each step with one.

```ts
// Effort: pipe() wraps the steps
map(pipe(trim, split(","), join(";")), [" a,b ", "c "])

// Effortless: the array is the pipe
map([trim, split(","), join(";")], [" a,b ", "c "])
// => ["a;b", "c"]
```

The array also types where m's inline `pipe()` cannot yet: TypeScript types each
step of the array from the input.

```ts
// Bad: m's pipe() types `read("id")` before it sees `todos`, and fails
filter(pipe(read("id"), isEqual(1)), todos)

// Good
filter([read("id"), isEqual(1)], todos)
```

Where a slot also accepts a plain value, eg. a key of a patcher, an array is
always a pipe, never the value.

```ts
// Bad: the array reads as a pipe
update({ tags: [] }, todo)
// throws "@asd14/m/update: expected 'patcher.tags' to be 'NonEmpty', got 'Empty'"

// Good: a function returns the array
update({ tags: () => [] }, todo)
```

### 5. Read a matcher as sugar over `isMatch`

A `*With` function that accepts a matcher tests each item with
`isMatch(matcher)`, eg. `filterWith(matcher, input)` is
`filter(isMatch(matcher), input)`. `isMatch` passes when the test of every key
returns `true`:

| Key of the matcher | Its test                                             |
| ------------------ | ---------------------------------------------------- |
| `key: value`       | `[read("key"), isEqual(value)]`                      |
| `key: predicate`   | `[read("key"), predicate]`                           |
| `key: [f, g]`      | `[read("key"), f, g]`                                |
| `"!key": …`        | passes when the test of `key` does not return `true` |

- A key is one own key, never a path: `{ "a.b": 1 }` matches a key named `a.b`
- `isEqual` compares with SameValueZero

### 6. Give each concept one rule, in every function

| Concept              | Rule                                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| A predicate passes   | when it returns `true`, not a truthy value                                                                                                      |
| Two values are equal | SameValueZero, as `Array.prototype.includes`                                                                                                    |
| A key                | an own key, read with `Object.hasOwn`, `__proto__` included                                                                                     |
| A prototype          | never changes: m writes every key as an own key                                                                                                 |
| An object            | a plain object: its prototype is `Object.prototype` or null                                                                                     |
| A sequence           | a string or an array. A function that cuts one returns the same kind. An item of a string is a UTF-16 code unit, as with `.length` and `.slice` |

```ts
// Bad: remove compares with `===`, while distinct uses SameValueZero
remove(NaN, [NaN, 1])
// => [NaN, 1]

// Good
remove(NaN, [NaN, 1])
// => [1]
```

### 7. Pass a callback only the item

A function should pass its callback the item and nothing else, unless the
position of the item is the function's job. A reducer, a comparator and a
strategy get the two values of their definition.

```ts
// Bad: map passes (item, index, array), and parseInt reads the index as its radix
map(parseInt, ["6", "8", "10"])
// => [6, NaN, 2]

// Good
map(parseInt, ["6", "8", "10"])
// => [6, 8, 10]

// Good: the index is the job of mapIndexed
mapIndexed((item, index) => `${index}:${item}`, ["a", "b"])
// => ["0:a", "1:b"]
```

> [!IMPORTANT]\
> **Needs clarification**: A function in a patcher of `update` and `evolve` gets
> `(currentValue, source)`, and `source` is not its job. Removing it makes
> `update({ total: sum })` work, but computing a key from other keys then needs
> a lambda: `map(user => update({ fullName: … }, user))`. Keep `source`, or
> remove it?

### 8. Leave out a feature TypeScript cannot type cleanly

When TypeScript cannot type a feature without a quirk, eg. a union input or a
`@ts-expect-error` in the caller's code, m should not support it.

```ts
// Bad: `all` wraps a non-array input, so its input type is `T | T[]`
all(isNumber, 5)
// => true

// Good: the input is an array, and anything else throws
all(isNumber, 5)
// throws "@asd14/m/all: expected 'input' to be 'Array', got 'Number'"
```

### 9. Meet what users of similar functions expect

Before you name a function in m, look at the functions that do the same job in
other major libraries, eg. lodash, Ramda, Remeda and es-toolkit. A user who
knows one of them should get what they expect from m's function. m is not a copy
of any of them: it adds what fits the function's job and spares a wrapper. Use
this rule as inspiration, and as the tie breaker when two other rules conflict.

```ts
// Bad: lodash's isObject is true for an array, so the same name for a
// prototype check misleads a lodash user
isObject([])

// Good: lodash, es-toolkit and Remeda call the prototype check isPlainObject
isPlainObject([])
// => false

// Good: filterWith accepts a matcher where Ramda's filter accepts only a function,
// see principle 1
```

<!--
  sh41: m is not a Ramda copy. The *With variants accept an object where Ramda
  accepts only a function, to spare a wrapper. Decided 2026-12-03.
-->

### 10. Name the function and the path in an error

A `TypeError` should name the public function, and the path to the bad part, eg.
an item of an array of steps or a key of a patcher. It should name a callback's
result by its call, eg. `'fn(input[0])'`.

```ts
// Bad: the engine's error, from inside the pipe
filter([read("id"), "x"], todos)
// throws "fns[1] is not a function"

// Good
filter([read("id"), "x"], todos)
// throws "@asd14/m/filter: expected 'fn[1]' to be 'Function', got 'String'"
```

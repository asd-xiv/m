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
  - [2. Types stay out of the way of the verbs](#2-types-stay-out-of-the-way-of-the-verbs)
- [Rules](#rules)
  - [1. Take the input last, and return a step without it](#1-take-the-input-last-and-return-a-step-without-it)
  - [2. Never share an optional parameter's type with the input](#2-never-share-an-optional-parameters-type-with-the-input)
  - [3. Never mutate the input](#3-never-mutate-the-input)
  - [4. Read an array in a function slot as a pipe](#4-read-an-array-in-a-function-slot-as-a-pipe)
  - [5. Read a matcher as sugar over `isMatch`](#5-read-a-matcher-as-sugar-over-ismatch)
  - [6. Give each concept one rule, in every function](#6-give-each-concept-one-rule-in-every-function)
  - [7. Pass a callback only the item](#7-pass-a-callback-only-the-item)
  - [8. Meet what users of similar functions expect](#8-meet-what-users-of-similar-functions-expect)
  - [9. Name the function and the path in an error](#9-name-the-function-and-the-path-in-an-error)

<!-- vim-markdown-toc -->

## Domain Vocabulary

| Term             | Means                                                                                                                                                                                                                   |
| :--------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step             | A one-argument function in a pipe, eg. `trim({ chars: "/" })`.                                                                                                                                                          |
| Predicate        | A function that returns a boolean, eg. `x => x > 18`.                                                                                                                                                                   |
| Predicate step   | A step that returns a boolean, eg. `isEqual(1)`.                                                                                                                                                                        |
| Strategy         | `(left, right) =>` one of the two values, eg. `definedWins`.                                                                                                                                                            |
| Comparator       | `(a, b) =>` a number that orders `a` and `b`, as `Array.prototype.sort` accepts, eg. the callback of `sortBy`. It returns an order, where a strategy returns one of the values.                                         |
| Reducer          | `(acc, item) =>` the next `acc`, eg. the callback of `reduce`.                                                                                                                                                          |
| Rounding         | `(options, input) =>` the input rounded to `options.decimals` decimals, eg. `round`.                                                                                                                                    |
| Indexed callback | A callback that also gets the position of the item, eg. `(item, index) =>` in `mapIndexed`. In `walkIndexed`, the position is the path to the value, eg. `["todos", 0, "title"]`.                                       |
| Matcher          | An object, sugar over a predicate. Each key accepts a value, a predicate or an array of steps, see [Read a matcher as sugar over `isMatch`](#5-read-a-matcher-as-sugar-over-ismatch).                                   |
| Patcher          | An object, sugar over a setter. Each key accepts a value, a function `(currentValue, source) => newValue` or an array of steps. `update` and `evolve` write the result to the key. In `evolve`, a key accepts no value. |
| Walk             | A visit to a value and to each value inside it, eg. `walk(when(isString, trim))`. The walk calls the step on a value, then enters what the step returns, if it is an array or a plain object.                           |

## Principles

### 1. Data flows top-down, effortlessly, through the pipes

Each step of a pipe takes what the step above returns. A lambda whose only job
is to route data to a function or a method is effort, even though the pipe
works.

Plain chain of verbs:

```ts
type Todo = { tags: (number | number[])[][] }
type FindTags = (todo: Todo) => number[]

// Effortless: each step takes the output of the step above
const findTags: FindTags = pipe(read("tags"), flatten)

// Effort: a lambda routes `tags` into a method
const findTags: FindTags = pipe(read("tags"), tags => tags.flat(2))

findTags({ tags: [[1], [2, [3]]] })
// => [1, 2, 3]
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
    deletedAt: isNothing,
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

### 2. Types stay out of the way of the verbs

A user writes the verbs of a pipe as plain JavaScript, eg.
`pipe(read("ids"), sort)`.

```ts
type Todo = { tags: number[][] }

// Effort: a cast among the verbs
const findTagIds = pipe(read("tags") as (todo: Todo) => number[][], flatten(1))

// Effortless: the declared type gives the pipe its input
type FindTagIds = (todo: Todo) => number[]

const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))
```

TypeScript cannot compute some output types, eg. what `walk` returns depends on
what its step returns at runtime. Type such an output with a type parameter that
only the user sets, behind `NoInfer`. The user then writes no step or cast that
only TypeScript needs.

```ts
type Todo = { title: string }

// Effort: a step only for TypeScript
const findTitle = pipe(
  walk(when(isString, trim)),
  value => value as Todo,
  read("title")
)

// Effortless: the user names the output type
const findTitle = pipe(walk<Todo>(when(isString, trim)), read("title"))
```

## Rules

The rules below make the principles testable.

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
type Config = { port?: number }
type FindPort = (config: Config) => number

const findPort: FindPort = pipe(read("port"), defaultTo(3000))

findPort({ port: undefined })
// => 3000
```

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

A function should never mutate an input.

- To update one, copy only what you change, and share the rest
- An array parameter is `readonly T[]`, a returned array is `T[]`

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
comparator, a strategy, a rounding or an indexed callback accepts a function
only: m calls it with two values at once, and a pipe calls each step with one.

```ts
// Effort: pipe() wraps the steps
map(pipe(trim, split(","), join(";")), [" a,b ", "c "])

// Effortless: the array is the pipe
map([trim, split(","), join(";")], [" a,b ", "c "])
// => ["a;b", "c"]
```

The array also types a generic first step, eg. `read("id")`: TypeScript types it
from the input. It cannot type a generic step right after another one, eg.
`[read("tags"), flatten(1)]`: declare a pipe for those, see principle 2. An
inline `pipe()` types its steps before it sees the input, and fails.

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

| Key of the matcher | Its test                        |
| :----------------- | :------------------------------ |
| `key: value`       | `[read("key"), isEqual(value)]` |
| `key: predicate`   | `[read("key"), predicate]`      |
| `key: [f, g]`      | `[read("key"), f, g]`           |

- A key is one own key, never a path or a negation: `{ "a.b": 1 }` matches a key
  named `a.b`, and `{ "!a": 1 }` a key named `!a`
- `isEqual` compares with SameValueZero

### 6. Give each concept one rule, in every function

| Concept              | Rule                                                                                                                                                                                                        |
| :------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A predicate passes   | when it returns `true`, not a truthy value                                                                                                                                                                  |
| Two values are equal | SameValueZero, as `Array.prototype.includes`                                                                                                                                                                |
| A key                | an own key, read with `Object.hasOwn`, `__proto__` included                                                                                                                                                 |
| A prototype          | never changes: m writes every key as an own key                                                                                                                                                             |
| An object            | a plain object: its prototype is the `Object.prototype` of any realm, or null                                                                                                                               |
| A cycle              | an object that contains itself, at any depth, eg. `a.self = a`. m never enters an object from inside itself. An object under two keys, eg. `{ left: a, right: a }`, is no cycle: m enters it under each key |
| A sequence           | a string or an array. A function that cuts one returns the same kind. An item of a string is a UTF-16 code unit, as with `.length` and `.slice`                                                             |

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
position of the item is the function's job. A reducer, a comparator, a strategy
and a rounding get the two values of their definition.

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

### 8. Meet what users of similar functions expect

Before you name a function in m, look at the functions that do the same job in
other major libraries, eg. lodash, Ramda, Remeda and es-toolkit.

Use this rule as inspiration, and as the tie breaker when two other rules
conflict.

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

### 9. Name the function and the path in an error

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

---
version: 0.3.0
status: draft
stage: alpha
---

# @asd14/m project specification

> A [point free][point-free] style, functional library for TypeScript, with a
> focus on object arrays.

[point-free]: https://en.wikipedia.org/wiki/Tacit_programming

Its terms are in [docs/spec/vocabulary.md](spec/vocabulary.md). The rules that
make its principles testable are in [docs/spec/rules.md](spec/rules.md).

## Table of contents

<!-- vim-markdown-toc GFM -->

- [Principles](#principles)
  - [1. 🪶 Data flows top-down through pipes](#1--data-flows-top-down-through-pipes)
  - [2. 🧩 Types (try to) stay out of the way](#2--types-try-to-stay-out-of-the-way)
  - [3. 🌲 Immutable](#3--immutable)
  - [4. 🧭 Complete and actionable errors](#4--complete-and-actionable-errors)
  - [5. 📖 Intuition driven](#5--intuition-driven)
- [Install](#install)
- [Pages](#pages)
- [Non-goals (refuses)](#non-goals-refuses)

<!-- vim-markdown-toc -->

## Principles

<!-- README.md and the use-asd14-m skill copy the code and the text above the
'should' rule of each principle, as their features. Update the three together
-->

### 1. 🪶 Data flows top-down through pipes

```ts
type FindTitles = (todos: Todo[]) => string[]

const findOpenTitles: FindTitles = pipe(
  filterWith({ isDone: false, tagId: isSomething }),
  sortWith({ createdAt: "desc" }),
  map([read("title"), trim, take(20)])
)

findOpenTitles(todos)
// => ["Buy milk", "Release v1"]
```

Where a function accepts a function param, it also allows an array of functions
which work as a pipe on the original function's input.

Some have a `*With` variant that takes a matcher object and works only on object
arrays: `find` has `findWith`, `filter` has `filterWith` etc. No extra routing
lambda, no `pipe` inside the `pipe`

Each step of a pipe should take what the step above returns. Where a lambda or
an inner `pipe` would only route data, m should take an array of steps or an
object.

**Why**:

- `x -> f -> g -> result`, _piping_, and `result = g(f(x))`, _composing_, differ
  only in syntax: same input, same transformations, same order, same result. m
  chooses the syntax that follows time, `input -> t0 -> t1 -> tn -> output`,
  given that:
  - we read from left to right
  - [left/back is in the past, right/front is the future](https://medium.com/@cwodtke/the-intuitive-and-the-unlearnable-cccffd9a762)
  - a lot of piping going on in your terminal or your CI _pipelines_
- Each inner `pipe` adds noise to the main one, so `[f, g]` is `pipe(f, g)`:

  ```diff
   pipe(
     filterWith({ isDone: false }),
  -  map(pipe(read("title"), trim, take(20)))
  +  map([read("title"), trim, take(20)])
   )
  ```

- A lambda whose only job is to route data to a function or a method is effort,
  even if the pipe works:

  ```diff
  -pipe(read("tags"), tags => tags.flat(Infinity))
  +pipe(read("tags"), flatten)
  ```

**Effects**:

- Each function takes its input last: `sort("desc", items)` (uncurried) or
  `sort("desc")(items)` (curried), see
  [rule 1](spec/rules.md#1-take-the-input-last-and-return-a-step-without-it)
- A function whose parameters before the input are all optional is a step as it
  is, eg. `trim` in `map(trim, names)`, see
  [rule 2](spec/rules.md#2-never-share-an-optional-parameters-type-with-the-input)
- An array in a function slot is always a pipe, never a value. A slot for a
  reducer, a comparator, a strategy, a rounding or an indexed callback takes a
  function only, see
  [rule 4](spec/rules.md#4-read-an-array-in-a-function-slot-as-a-pipe)
- Each key of a matcher accepts a value, a predicate or an array of steps, see
  [rule 5](spec/rules.md#5-read-a-matcher-as-sugar-over-ismatch)
- The callback of `map` gets only the item, so `map(parseInt, ["6", "8"])`
  returns `[6, 8]`, see [rule 7](spec/rules.md#7-pass-a-callback-only-the-item)

### 2. 🧩 Types (try to) stay out of the way

```ts
type FindTagIds = (todo: Todo) => number[]

// The declared type gives the pipe its input
const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))

// `todos` gives the array of functions its input
filter([read("tagId"), isEqual(1)], todos)
```

Smart sounding names like `UnaryMorphism` and other-worldly psychedelic types
like `ConvergeFn` do the work, so your verbs read as plain JavaScript

A user should write no step and no cast that only TypeScript needs.

**Why**:

- A cast hides the verbs around it:

  ```diff
  -pipe(read("tags") as (todo: Todo) => number[][], flatten(1))
  +pipe(read("tags"), flatten(1))
  ```

**Effects**:

- In an array of steps, TypeScript types a generic first step from the input,
  eg. `read("tagId")`, which an inline `pipe()` cannot do. A generic step right
  after another one needs a declared pipe, eg. `findTagIds`, see
  [rule 4](spec/rules.md#4-read-an-array-in-a-function-slot-as-a-pipe)
- TypeScript cannot compute some output types, eg. what `walk` returns depends
  on what its step returns at runtime. Such an output is a type parameter that
  only the user sets, behind `NoInfer`:

  ```diff
  -pipe(walk(when(isString, trim)), value => value as Todo, read("title"))
  +pipe(walk<Todo>(when(isString, trim)), read("title"))
  ```

- The middle steps of an array in a matcher or a patcher have no types yet, see
  [pending.md](spec/pending.md#deferred)

### 3. 🌲 Immutable

```ts
const todo = { title: "Buy milk", isDone: false }

update({ isDone: true }, todo)
// => { title: "Buy milk", isDone: true }
// `todo` is still { title: "Buy milk", isDone: false }
```

Functions return new data, input is never mutated

A function should copy only what it changes, and share the rest.

**Why**:

- `Array.prototype.sort` sorts in place, so the array of the caller changes too

**Effects**:

- An array parameter is `readonly T[]`, a returned array is `T[]`, see
  [rule 3](spec/rules.md#3-never-mutate-the-input)

### 4. 🧭 Complete and actionable errors

```ts
type SortIds = (response: { ids: number[] }) => number[]

const sortIds: SortIds = pipe(read("ids"), sort("desc"))

sortIds(JSON.parse("{}"))
// throws "@asd14/m/sort: expected 'input' to be 'Array', got 'Undefined'"
```

Broken pipes name the function, the part at fault, what it expected and what it
got, instead of `cannot read property of undefined`

An error should name the public function, and the path to the bad part, eg. an
item of an array of steps or a key of a patcher.

**Why**:

- Debugging a `pipe` can be hell: `cannot read property of undefined` is useless
  to pinpoint what step broke
- API responses, user input, event payloads and JSON parsing all bypass
  TypeScript at runtime

**Effects**:

- Every public function checks its arguments at runtime, see
  [decision 02](decisions/02.add-runtime-type-checks.md)
- An error names a step of an array by its index, eg. `fn[1]`, see
  [rule 9](spec/rules.md#9-name-the-function-and-the-path-in-an-error)

### 5. 📖 Intuition driven

```ts
first([3, 1, 2])
// => 3

first("abc")
// => "a"
```

`first` works on arrays and strings because both are ordered sequences

A function should do what users of similar functions expect, and follow one rule
per concept.

**Why**:

- A user who knows which values `isEqual` counts as equal also knows which items
  `remove` removes, and which `distinct` leaves out
- A name that does another job elsewhere misleads, eg. `isObject([])` is `true`
  in lodash

**Effects**:

- Equality, own keys, plain objects, cycles and sequences mean the same in every
  function, see
  [rule 6](spec/rules.md#6-give-each-concept-one-rule-in-every-function)
- The names follow other major libraries, eg. lodash, Ramda, Remeda and
  es-toolkit, see
  [rule 8](spec/rules.md#8-meet-what-users-of-similar-functions-expect)
- Each function is in the subpath of each kind of value it takes, eg. `first` in
  `@asd14/m/array` and `@asd14/m/string`

## Install

m needs Node `^26.13.0`.

```sh
npm install @asd14/m
npx @asd14/m list fn
# => all       array          Test if all elements of an array satisfy …
# => …
```

## Pages

| Page                                          | Contains                                             |
| :-------------------------------------------- | :--------------------------------------------------- |
| [docs/spec/vocabulary.md](spec/vocabulary.md) | the terms                                            |
| [docs/spec/rules.md](spec/rules.md)           | the rules that make the principles testable          |
| [docs/spec/pending.md](spec/pending.md)       | what this version leaves out, and the open questions |

## Non-goals (refuses)

- A path or a negation as the key of a matcher, eg. `{ "a.b": 1 }` or
  `{ "!a": 1 }`. Read the path with `filter([read(["a", "b"]), isEqual(1)])`,
  and negate the value with `filterWith({ a: not(isEqual(1)) })`, see
  [rule 5](spec/rules.md#5-read-a-matcher-as-sugar-over-ismatch)
- The index and the array as arguments of a callback. `mapIndexed` passes the
  index, see [rule 7](spec/rules.md#7-pass-a-callback-only-the-item)
